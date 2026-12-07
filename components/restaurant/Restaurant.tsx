"use client";
import { useEffect, useState } from "react";
import { useSiteLanguage } from "@/components/SiteLanguage";
import DeviceFrame, { type Presentation } from "@/components/DeviceFrame";
import RestaurantAvatar from "./RestaurantAvatar";
import { restaurantAction as action } from "./client";
import {
  menu,
  categories,
  toppings,
  canCombo,
  comboDrinks,
  money,
  unitPrice,
  type Line,
  type Item,
} from "@/experiences/lucia/menu";
type State = {
  lines: Line[];
  service: "dine-in" | "takeaway";
  allergy: boolean;
  revision: number;
  review?: number;
  ticket?: string;
  total: number;
};
const blank = (item: Item): Line => ({
  id: "",
  itemId: item.id,
  quantity: 1,
  remove: [],
  extra: [],
  plain: false,
  combo: false,
  drink: "cola",
  large: false,
  ice: "regular",
  salt: "regular",
  sauceSide: false,
});
export default function Restaurant() {
  const { language, t } = useSiteLanguage();
  const es = language === "es";
  const [state, setState] = useState<State | null>(null),
    [category, setCategory] = useState("all"),
    [mode, setMode] = useState<Presentation>("kiosk"),
    [draft, setDraft] = useState<Line | null>(null),
    [active, setActive] = useState(false),
    [voice, setVoice] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [ready, setReady] = useState(false);
  async function refresh() {
    const r = await fetch("/api/lucia");
    if (!r.ok) throw new Error("Unable to load order");
    const d = await r.json();
    setState(d.session);
    setVoice(d.voice);
    setReady(true);
  }
  useEffect(() => {
    void refresh().catch(() =>
      setError(
        t(
          "Unable to load the menu. Refresh to try again.",
          "No se pudo cargar. Recargá la página.",
        ),
      ),
    );
  }, []);
  useEffect(() => {
    if (state) void action("language", { language }).catch(() => {});
  }, [language, Boolean(state)]);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      void refresh().catch(() => {});
    }, 2500);
    return () => clearInterval(timer);
  }, [active]);
  useEffect(() => {
    if (!state || active || state.ticket) return;
    const timer = setTimeout(() => {
      void action("end").then(() => setState(null));
    }, 300000);
    return () => clearTimeout(timer);
  }, [state, active]);
  async function perform(fn: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t("Please try again.", "Intentá de nuevo."),
      );
    } finally {
      setBusy(false);
    }
  }
  async function ensure() {
    if (!state) {
      const s = await action("session", { language });
      setState(s);
    }
  }
  async function command(args: Record<string, unknown>) {
    await ensure();
    await action("order", { args });
  }
  const selected = draft ? menu.find((i) => i.id === draft.itemId)! : null;
  function details(l: Line) {
    const labels = [
      l.plain ? t("Plain", "Sencilla") : "",
      ...l.remove.map((k) => `${t("No", "Sin")} ${toppings[k][language]}`),
      ...l.extra.map((k) => `+ ${toppings[k][language]}`),
      l.combo
        ? `${t("Combo", "Combo")} · ${menu.find((i) => i.id === l.drink)?.[language]}`
        : "",
      l.large ? t("Large", "Grande") : "",
      l.ice !== "regular"
        ? t(
            l.ice === "none" ? "No ice" : "Light ice",
            l.ice === "none" ? "Sin hielo" : "Poco hielo",
          )
        : "",
      l.salt === "none" ? t("No salt", "Sin sal") : "",
      l.sauceSide ? t("Sauce on the side", "Salsa aparte") : "",
    ];
    return labels.filter(Boolean).join(" · ");
  }
  return (
    <main className="restaurant" lang={language}>
      <header className="rest-heading">
        <div>
          <span className="rest-eyebrow">ONESOURCE · AI KIOSK</span>
          <h1>
            Brasa <i>&</i> Bun
          </h1>
          <p>{t("Big flavor. Your way.", "Mucho sabor. A tu manera.")}</p>
        </div>
        <div className="rest-badge">
          {t(
            "Meet Lucía, your virtual host",
            "Conocé a Lucía, tu anfitriona virtual",
          )}
          <small>English / Español</small>
        </div>
      </header>
      <div className="rest-layout">
        <section className="rest-host">
          <DeviceFrame
            mode={mode}
            onChange={setMode}
            spanish={es}
            assistantName="Lucía"
          >
            <RestaurantAvatar
              active={active}
              language={language}
              onStop={() => setActive(false)}
              onError={setError}
              onActivity={() => {
                void refresh().catch(() => {});
              }}
            />
          </DeviceFrame>
          <button
            className="rest-primary rest-talk"
            disabled={busy || !ready || !voice || Boolean(state?.ticket)}
            onClick={() => {
              if (active) setActive(false);
              else
                void perform(async () => {
                  await ensure();
                  setActive(true);
                });
            }}
          >
            {active
              ? t("End conversation", "Terminar conversación")
              : t("Talk to Lucía", "Hablar con Lucía")}
          </button>
          <p className="rest-help">
            {voice
              ? t(
                  "Tell her your order, or build it on screen. Voice starts only when you choose.",
                  "Contale tu pedido o armalo por pantalla. La voz inicia solo cuando vos elegís.",
                )
              : t(
                  "Self-service is ready. Live voice is awaiting configuration.",
                  "El autoservicio está listo. La voz está pendiente de configuración.",
                )}
          </p>
        </section>
        <section className="rest-menu">
          <div className="rest-menu-title">
            <div>
              <span className="rest-eyebrow">
                {t("FRESH PICKS", "TUS FAVORITOS")}
              </span>
              <h2>{t("What are you craving?", "¿Qué se te antoja?")}</h2>
            </div>
            <span>{t("Menu prices in USD", "Precios en USD")}</span>
          </div>
          <img
            className="rest-food-banner"
            src="/restaurant-feast.png"
            alt={t(
              "Burgers, crispy chicken, golden fries and lemonade",
              "Hamburguesas, pollo crujiente, papas y limonada",
            )}
          />
          <div
            className="rest-categories"
            aria-label={t("Menu categories", "Categorías del menú")}
          >
            {categories.map(([id, en, sp]) => (
              <button
                key={id}
                aria-pressed={category === id}
                onClick={() => setCategory(id)}
              >
                {es ? sp : en}
              </button>
            ))}
          </div>
          <div className="rest-products">
            {menu
              .filter((i) => category === "all" || i.category === category)
              .map((item) => (
                <button
                  className="rest-product"
                  key={item.id}
                  disabled={busy || Boolean(state?.ticket) || !ready}
                  onClick={() => setDraft(blank(item))}
                >
                  <span
                    className={`rest-food food-${item.category}`}
                    aria-hidden="true"
                  >
                    {item.emoji}
                  </span>
                  <span className="rest-product-copy">
                    <strong>{item[language]}</strong>
                    <span>{item.description[es ? 1 : 0]}</span>
                    <b>
                      {money(item.cents)} <i>+</i>
                    </b>
                  </span>
                </button>
              ))}
          </div>
        </section>
        <aside className="rest-cart">
          <span className="rest-eyebrow">
            {t("MADE FOR YOU", "HECHO PARA VOS")}
          </span>
          <h2>{t("Your order", "Tu pedido")}</h2>
          <div className="rest-service">
            {(["takeaway", "dine-in"] as const).map((s) => (
              <button
                key={s}
                aria-pressed={(state?.service || "takeaway") === s}
                disabled={busy || Boolean(state?.ticket) || !ready}
                onClick={() =>
                  void perform(() => command({ op: "service", service: s }))
                }
              >
                {s === "takeaway"
                  ? t("Takeaway", "Para llevar")
                  : t("Dine in", "Comer aquí")}
              </button>
            ))}
          </div>
          {!state?.lines.length && (
            <div className="rest-empty">
              <span>🍔</span>
              <h3>
                {t(
                  "Something delicious starts here",
                  "Algo delicioso empieza aquí",
                )}
              </h3>
              <p>
                {t(
                  "Pick a favorite. Make it yours.",
                  "Elegí tu favorito. Hacelo a tu gusto.",
                )}
              </p>
            </div>
          )}
          {state?.lines.map((l) => (
            <div className="rest-line" key={l.id}>
              <strong>
                {l.quantity} × {menu.find((i) => i.id === l.itemId)?.[language]}{" "}
                <span>{money(unitPrice(l) * l.quantity)}</span>
              </strong>
              <p>{details(l)}</p>
              {!state.ticket && (
                <div>
                  <button disabled={busy} onClick={() => setDraft({ ...l })}>
                    {t("Edit", "Editar")}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      void perform(() =>
                        command({ op: "remove", lineId: l.id }),
                      )
                    }
                  >
                    {t("Remove", "Quitar")}
                  </button>
                </div>
              )}
            </div>
          ))}
          {Boolean(state?.lines.length) && (
            <>
              <div className="rest-total">
                <span>{t("Total", "Total")}</span>
                <strong>{money(state!.total)}</strong>
              </div>
              <p className="rest-help">
                {t(
                  "Illustrative tax included · no extra fees",
                  "Impuesto ilustrativo incluido · sin cargos extra",
                )}
              </p>
            </>
          )}
          {state?.allergy && (
            <p className="rest-warning" role="alert">
              {t(
                "Allergy flagged. Ask restaurant staff to review ingredients and cross-contact before ordering. Checkout is paused.",
                "Alergia indicada. Pedí al personal revisar ingredientes y contaminación cruzada. La confirmación está pausada.",
              )}
            </p>
          )}
          {state?.ticket ? (
            <div className="rest-ticket" role="status">
              <strong>
                {t(
                  "Your demo order is ready",
                  "Tu pedido de demostración está listo",
                )}
              </strong>
              <b>{state.ticket}</b>
              <p>
                {t(
                  "No payment taken. Not sent to a kitchen.",
                  "Sin cobro. No se envió a una cocina.",
                )}
              </p>
              <button
                className="rest-primary"
                disabled={busy}
                onClick={() => {
                  setActive(false);
                  void perform(async () => {
                    await action("session", { language });
                  });
                }}
              >
                {t("New order", "Nuevo pedido")}
              </button>
            </div>
          ) : (
            <>
              <button
                className="rest-primary"
                disabled={busy || !state?.lines.length || state.allergy}
                onClick={() => void perform(() => command({ op: "review" }))}
              >
                {t("Review order", "Revisar pedido")}
              </button>
              <button
                className="rest-allergy"
                disabled={busy || !ready}
                onClick={() =>
                  void perform(() => command({ op: "allergy", allergy: true }))
                }
              >
                {t(
                  "Food allergy? Ask for help",
                  "¿Alergia alimentaria? Pedí ayuda",
                )}
              </button>
            </>
          )}
          <p className="rest-help">
            {t(
              "Original restaurant concept · self-service demonstration",
              "Concepto original de restaurante · demostración de autoservicio",
            )}
          </p>
        </aside>
      </div>
      {error && (
        <div className="rest-error" role="alert">
          {error}
          <button
            aria-label={t("Dismiss", "Cerrar")}
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}
      {draft && selected && (
        <div className="rest-overlay">
          <section
            className="rest-modal"
            role="dialog"
            aria-modal="true"
            aria-label={t("Customize your order", "Personalizá tu pedido")}
          >
            <button
              className="rest-close"
              onClick={() => setDraft(null)}
              aria-label={t("Close customization", "Cerrar opciones")}
            >
              ×
            </button>
            <span className="rest-eyebrow">
              {t("MAKE IT YOURS", "A TU GUSTO")}
            </span>
            <h2>{selected[language]}</h2>
            <p>{selected.description[es ? 1 : 0]}</p>
            <label>
              {t("Quantity", "Cantidad")}
              <input
                aria-label={t("Quantity", "Cantidad")}
                type="number"
                min="1"
                max="20"
                value={draft.quantity}
                onChange={(e) =>
                  setDraft({ ...draft, quantity: Number(e.target.value) })
                }
              />
            </label>
            {selected.ingredients.length > 0 && (
              <>
                <label className="rest-check">
                  <input
                    type="checkbox"
                    checked={draft.plain}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        plain: e.target.checked,
                        remove: [],
                      })
                    }
                  />
                  {t(
                    "Plain — no toppings or sauce (add extras below)",
                    "Sencilla — sin ingredientes ni salsa (agregá extras abajo)",
                  )}
                </label>
                <h3>{t("Leave it out", "Sin estos ingredientes")}</h3>
                <div className="rest-options">
                  {selected.ingredients.map((k) => (
                    <button
                      key={k}
                      disabled={draft.plain}
                      aria-pressed={draft.remove.includes(k)}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          remove: draft.remove.includes(k)
                            ? draft.remove.filter((v) => v !== k)
                            : [...draft.remove, k],
                          extra: draft.extra.filter((v) => v !== k),
                        })
                      }
                    >
                      {t("No ", "Sin ")}
                      {toppings[k][language]}
                    </button>
                  ))}
                </div>
              </>
            )}
            {["burgers", "chicken", "tenders", "sides"].includes(
              selected.category,
            ) && (
              <>
                <h3>{t("A little extra", "Un extra")}</h3>
                <div className="rest-options">
                  {Object.entries(toppings)
                    .filter(
                      ([k]) =>
                        k !== "patty" ||
                        ["classic", "double", "bacon"].includes(selected.id),
                    )
                    .map(([k, v]) => (
                      <button
                        key={k}
                        aria-pressed={draft.extra.includes(k)}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            extra: draft.extra.includes(k)
                              ? draft.extra.filter((x) => x !== k)
                              : [...draft.extra, k],
                            remove: draft.remove.filter((x) => x !== k),
                          })
                        }
                      >
                        {v[language]}{" "}
                        {v.cents ? `+${money(v.cents)}` : t("free", "gratis")}
                      </button>
                    ))}
                </div>
                <label className="rest-check">
                  <input
                    type="checkbox"
                    checked={draft.sauceSide}
                    onChange={(e) =>
                      setDraft({ ...draft, sauceSide: e.target.checked })
                    }
                  />
                  {t("Sauce on the side", "Salsa aparte")}
                </label>
              </>
            )}
            {canCombo(selected) && (
              <div className="rest-combo">
                <label className="rest-check">
                  <input
                    type="checkbox"
                    checked={draft.combo}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        combo: e.target.checked,
                        large: false,
                      })
                    }
                  />
                  <strong>{t("Make it a combo", "Hacelo combo")} +$3.95</strong>
                </label>
                <p>
                  {t(
                    "Regular fries + your choice of drink",
                    "Papas regulares + tu bebida favorita",
                  )}
                </p>
                {draft.combo && (
                  <label>
                    {t("Choose your drink", "Elegí tu bebida")}
                    <select
                      value={draft.drink}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          drink: e.target.value,
                          large:
                            e.target.value === "water" ? false : draft.large,
                        })
                      }
                    >
                      {comboDrinks.map((id) => (
                        <option key={id} value={id}>
                          {menu.find((i) => i.id === id)?.[language]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}
            {((draft.combo && draft.drink !== "water") ||
              ["fries", "cola", "zero", "tea", "lemonade"].includes(
                selected.id,
              )) && (
              <label className="rest-check">
                <input
                  type="checkbox"
                  checked={draft.large}
                  onChange={(e) =>
                    setDraft({ ...draft, large: e.target.checked })
                  }
                />
                {t("Go large +$1.00", "Tamaño grande +$1.00")}
              </label>
            )}
            {((draft.combo && draft.drink !== "water") ||
              ["cola", "zero", "tea", "lemonade"].includes(selected.id)) && (
              <label>
                {t("Ice", "Hielo")}
                <select
                  value={draft.ice}
                  onChange={(e) =>
                    setDraft({ ...draft, ice: e.target.value as Line["ice"] })
                  }
                >
                  <option value="regular">
                    {t("Regular ice", "Hielo regular")}
                  </option>
                  <option value="light">{t("Light ice", "Poco hielo")}</option>
                  <option value="none">{t("No ice", "Sin hielo")}</option>
                </select>
              </label>
            )}
            {(draft.combo ||
              ["fries", "loaded", "family", "kids"].includes(selected.id)) && (
              <label className="rest-check">
                <input
                  type="checkbox"
                  checked={draft.salt === "none"}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      salt: e.target.checked ? "none" : "regular",
                    })
                  }
                />
                {t("No added salt on fries", "Papas sin sal añadida")}
              </label>
            )}
            <p className="rest-help">
              {t("Allergens (illustrative): ", "Alérgenos (ilustrativos): ")}
              {selected.allergens.length
                ? selected.allergens
                    .map((a) =>
                      es
                        ? {
                            wheat: "trigo",
                            milk: "leche",
                            egg: "huevo",
                            soy: "soya",
                            sesame: "sésamo",
                          }[a] || a
                        : a,
                    )
                    .join(", ")
                : t(
                    "No listed recipe allergens",
                    "Sin alérgenos listados en la receta",
                  )}
              .{" "}
              {t(
                "Shared preparation areas. Ask staff about allergies.",
                "Áreas de preparación compartidas. Consultá al personal sobre alergias.",
              )}
            </p>
            <button
              className="rest-primary"
              disabled={
                busy ||
                !Number.isInteger(draft.quantity) ||
                draft.quantity < 1 ||
                draft.quantity > 20
              }
              onClick={() =>
                void perform(async () => {
                  const { id, ...line } = draft;
                  await command({
                    op: id ? "update" : "add",
                    lineId: id || undefined,
                    line,
                  });
                  setDraft(null);
                })
              }
            >
              {draft.id
                ? t("Save changes", "Guardar cambios")
                : t("Add to order", "Agregar al pedido")}{" "}
              · {money(unitPrice(draft) * draft.quantity)}
            </button>
          </section>
        </div>
      )}
      {state?.review === state?.revision &&
        state?.lines.length &&
        !state.ticket && (
          <div className="rest-overlay">
            <section
              className="rest-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t("Review order", "Revisar pedido")}
            >
              <h2>{t("Everything just right?", "¿Todo a tu gusto?")}</h2>
              <p>
                {state.service === "takeaway"
                  ? t("Takeaway", "Para llevar")
                  : t("Dine in", "Comer aquí")}
              </p>
              {state.lines.map((l) => (
                <div className="rest-line" key={l.id}>
                  <strong>
                    {l.quantity} ×{" "}
                    {menu.find((i) => i.id === l.itemId)?.[language]} —{" "}
                    {money(unitPrice(l) * l.quantity)}
                  </strong>
                  <p>{details(l)}</p>
                </div>
              ))}
              <div className="rest-total">
                Total <strong>{money(state.total)}</strong>
              </div>
              <p>
                {t(
                  "This confirms a demonstration order. No payment is taken and nothing is sent to a kitchen.",
                  "Confirmás un pedido de demostración. No se cobra ni se envía a una cocina.",
                )}
              </p>
              <button
                className="rest-primary"
                disabled={busy}
                onClick={() => {
                  setActive(false);
                  void perform(() =>
                    action("checkout", { revision: state.revision }),
                  );
                }}
              >
                {t("Confirm demo order", "Confirmar pedido demo")}
              </button>
              <button
                className="rest-allergy"
                disabled={busy}
                onClick={() =>
                  void perform(() =>
                    command({ op: "service", service: state.service }),
                  )
                }
              >
                {t("Back to editing", "Volver a editar")}
              </button>
            </section>
          </div>
        )}
    </main>
  );
}
