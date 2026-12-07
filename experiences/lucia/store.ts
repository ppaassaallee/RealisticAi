import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  menu,
  toppings,
  canCombo,
  comboDrinks,
  unitPrice,
  knowledge,
  type Line,
  type Lang,
} from "./menu";
export type Session = {
  id: string;
  expires: number;
  language: Lang;
  lines: Line[];
  service: "dine-in" | "takeaway";
  allergy: boolean;
  revision: number;
  review?: number;
  ticket?: string;
  conversation?: { id: string; url: string; token: string };
  epoch: number;
};
type DB = Record<string, Session>;
const file = () =>
  path.resolve(process.env.LUCIA_DATA_FILE || "data/lucia.json");
export function transact<T>(fn: (db: DB) => T): T {
  const p = file();
  const db: DB = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {};
  const result = fn(db);
  for (const [id, s] of Object.entries(db))
    if (s.expires < Date.now() - 600000) delete db[id];
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p + ".tmp", JSON.stringify(db), { mode: 0o600 });
  fs.renameSync(p + ".tmp", p);
  return result;
}
export function session(db: DB, id: string) {
  const s = db[id];
  if (!s || s.expires < Date.now())
    throw new Error("Start a session first / Iniciá una sesión primero");
  return s;
}
export function create(language: Lang) {
  return transact((db) => {
    const s: Session = {
      id: randomUUID(),
      expires: Date.now() + 1800000,
      language,
      lines: [],
      service: "takeaway",
      allergy: false,
      revision: 0,
      epoch: 0,
    };
    db[s.id] = s;
    return s;
  });
}
export function view(s: Session) {
  return {
    language: s.language,
    lines: s.lines,
    service: s.service,
    allergy: s.allergy,
    revision: s.revision,
    review: s.review,
    ticket: s.ticket,
    total: s.lines.reduce((n, l) => n + unitPrice(l) * l.quantity, 0),
  };
}
const keys = Object.keys(toppings) as [string, ...string[]];
const schema = z
  .object({
    itemId: z.string(),
    quantity: z.number().int().min(1).max(20).default(1),
    remove: z.array(z.enum(keys)).max(16).default([]),
    extra: z.array(z.enum(keys)).max(16).default([]),
    plain: z.boolean().default(false),
    combo: z.boolean().default(false),
    drink: z.enum(["cola", "zero", "lemonade", "tea", "water"]).default("cola"),
    large: z.boolean().default(false),
    ice: z.enum(["regular", "light", "none"]).default("regular"),
    salt: z.enum(["regular", "none"]).default("regular"),
    sauceSide: z.boolean().default(false),
  })
  .strict();
export function validateLine(raw: unknown, id: string = randomUUID()): Line {
  const v = schema.parse(raw);
  const item = menu.find((i) => i.id === v.itemId);
  if (!item)
    throw new Error(
      "Choose an item from the menu / Elegí un producto del menú",
    );
  v.remove = [...new Set(v.remove)];
  v.extra = [...new Set(v.extra)];
  if (v.remove.some((k) => !item.ingredients.includes(k)))
    throw new Error(
      "This ingredient is not on this item / Este ingrediente no viene en este producto",
    );
  if (v.extra.some((k) => v.remove.includes(k)))
    throw new Error(
      "Cannot remove and add the same topping / No se puede quitar y agregar lo mismo",
    );
  if (v.combo && !canCombo(item))
    throw new Error(
      "This item is not eligible for a combo / Este producto no admite combo",
    );
  if (
    v.extra.includes("patty") &&
    !["classic", "double", "bacon"].includes(item.id)
  )
    throw new Error(
      "Extra beef is available on beef burgers only / Carne extra solo en hamburguesas de res",
    );
  if (
    v.extra.length &&
    !["burgers", "chicken", "tenders", "sides"].includes(item.category)
  )
    throw new Error("No toppings available / Sin extras disponibles");
  if (
    v.large &&
    !v.combo &&
    !(
      item.id === "fries" ||
      ["cola", "zero", "tea", "lemonade"].includes(item.id)
    )
  )
    throw new Error("Large is unavailable / Tamaño grande no disponible");
  if (v.combo && v.large && v.drink === "water")
    throw new Error("Water has one size / El agua tiene un solo tamaño");
  if (v.combo && !comboDrinks.includes(v.drink))
    throw new Error("Choose a combo drink");
  return { ...v, id };
}
export function order(id: string, raw: unknown) {
  const a = z
    .object({
      op: z.enum([
        "menu",
        "cart",
        "add",
        "update",
        "remove",
        "service",
        "allergy",
        "review",
        "clear",
      ]),
      line: z.unknown().optional(),
      lineId: z.string().optional(),
      service: z.enum(["dine-in", "takeaway"]).optional(),
      allergy: z.boolean().optional(),
    })
    .strict()
    .parse(raw);
  return transact((db) => {
    const s = session(db, id);
    if (a.op === "menu")
      return {
        menu: menu.map((i) => ({
          id: i.id,
          en: i.en,
          es: i.es,
          cents: i.cents,
        })),
        rules:
          "Use the menu and customization rules supplied in your system context. All prices are cents USD. Use cart before edits. Call add for each separately customized item.",
      };
    if (a.op === "cart") {
      if (a.lineId) {
        const line = s.lines.find((l) => l.id === a.lineId);
        if (!line) throw new Error("Order line not found");
        return { line, total: view(s).total };
      }
      return view(s);
    }
    if (s.ticket) throw new Error("Start a new order / Iniciá un nuevo pedido");
    if (a.op === "review") {
      if (!s.lines.length)
        throw new Error("Your order is empty / Tu pedido está vacío");
      if (s.allergy)
        throw new Error(
          "Staff must review your allergy before checkout / El personal debe revisar tu alergia antes de confirmar",
        );
      s.review = s.revision;
      return {
        ...view(s),
        instruction:
          "Read the summary. Customer must tap Confirm demo order on screen. No payment or kitchen dispatch occurs.",
      };
    }
    if (a.op === "add") {
      if (s.lines.length >= 30)
        throw new Error("Order limit reached / Límite del pedido alcanzado");
      s.lines.push(validateLine(a.line));
    }
    if (a.op === "update" || a.op === "remove") {
      const index = s.lines.findIndex((l) => l.id === a.lineId);
      if (index < 0)
        throw new Error("Order line not found / Producto no encontrado");
      if (a.op === "remove") s.lines.splice(index, 1);
      else s.lines[index] = validateLine(a.line, s.lines[index].id);
    }
    if (a.op === "service")
      s.service = z.enum(["dine-in", "takeaway"]).parse(a.service);
    if (a.op === "allergy") {
      if (a.allergy !== true)
        throw new Error(
          "Allergy flag requires staff review; start a new order after review.",
        );
      s.allergy = true;
    }
    if (a.op === "clear") s.lines = [];
    s.revision++;
    delete s.review;
    return view(s);
  });
}
export function checkout(id: string, revision: number) {
  return transact((db) => {
    const s = session(db, id);
    if (s.ticket) return view(s);
    if (
      s.allergy ||
      !s.lines.length ||
      s.review !== s.revision ||
      revision !== s.revision
    )
      throw new Error(
        "Review your current order first / Revisá el pedido actual primero",
      );
    s.ticket = "BB-" + randomUUID().slice(0, 8).toUpperCase();
    return view(s);
  });
}

export function voiceResult(result: any) {
  if (Buffer.byteLength(JSON.stringify(JSON.stringify(result)), "utf8") < 3000)
    return result;
  if (Array.isArray(result.lines))
    return {
      total: result.total,
      revision: result.revision,
      service: result.service,
      allergy: result.allergy,
      lineIndex: result.lines.map((l: Line) => [l.id, l.itemId, l.quantity]),
      instruction:
        "Compact cart: lineIndex entries are [lineId,itemId,quantity]. For full modifiers call cart with lineId. Review the full summary on screen.",
    };
  return { error: "Result too large; use the screen to review." };
}
