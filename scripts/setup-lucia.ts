import fs from "node:fs";
import { tavus, TavusError } from "../lib/tavus";
import { prompt } from "../experiences/lucia/provider";
import { toppings, menu } from "../experiences/lucia/menu";
const env = process.env.LUCIA_ENV_FILE || ".env.local";
function save(key: string, value: string) {
  let text = fs.existsSync(env) ? fs.readFileSync(env, "utf8") : "";
  const re = new RegExp(`^${key}=.*$`, "m");
  text = re.test(text)
    ? text.replace(re, `${key}=${value}`)
    : text + `\n${key}=${value}\n`;
  fs.writeFileSync(env, text, { mode: 0o600 });
  process.env[key] = value;
}
if (!process.env.TAVUS_API_KEY)
  throw new Error("Configure server API credentials first.");
if (
  process.env.LUCIA_PAL_ID &&
  [process.env.TAVUS_PAL_ID, process.env.JULIANA_PAL_ID].includes(
    process.env.LUCIA_PAL_ID,
  )
)
  throw new Error("Refusing to modify another assistant.");
const face =
  process.env.LUCIA_FACE_ID || process.env.JULIANA_FACE_ID || "r9d30b0e55ac";
const layers = {
  llm: { model: "tavus-gpt-sol" },
  perception: { perception_model: "off" },
  conversational_flow: {
    turn_detection_model: "sparrow-2",
    turn_taking_patience: "medium",
    pal_interruptibility: "medium",
  },
  tts: { voice_settings: { speed: 1.0 } },
};
if (!process.env.LUCIA_PAL_ID) {
  const p = await tavus("/pals", {
    pal_name: "Lucía · Brasa & Bun · OneSource",
    default_face_id: face,
    pipeline_mode: "full",
    system_prompt: prompt,
    languages: ["en", "es"],
    layers,
  });
  save("LUCIA_PAL_ID", p.pal_id);
} else {
  try {
    await tavus(
      `/pals/${process.env.LUCIA_PAL_ID}`,
      [{ op: "replace", path: "/system_prompt", value: prompt }],
      "PATCH",
    );
  } catch (e) {
    if (!(e instanceof TavusError && e.status === 304)) throw e;
  }
}
save("LUCIA_FACE_ID", face);
const tool = {
  name: "restaurantOrder",
  description:
    "For cart, optional lineId retrieves one line with full modifiers. Read menu/cart, add a customized item, replace an existing line, remove, set service/allergy, clear or review. Returns authoritative totals. Update requires full desired line and lineId. Review requires customer screen confirmation; cannot charge or send to a kitchen.",
  parameters: {
    type: "object",
    properties: {
      op: {
        type: "string",
        enum: [
          "menu",
          "cart",
          "add",
          "update",
          "remove",
          "service",
          "allergy",
          "review",
          "clear",
        ],
      },
      lineId: { type: "string" },
      service: { type: "string", enum: ["dine-in", "takeaway"] },
      allergy: { type: "boolean" },
      line: {
        type: "object",
        properties: {
          itemId: { type: "string", enum: menu.map((i) => i.id) },
          quantity: { type: "integer", minimum: 1, maximum: 20 },
          remove: {
            type: "array",
            items: { type: "string", enum: Object.keys(toppings) },
          },
          extra: {
            type: "array",
            items: { type: "string", enum: Object.keys(toppings) },
          },
          plain: { type: "boolean" },
          combo: { type: "boolean" },
          drink: {
            type: "string",
            enum: ["cola", "zero", "lemonade", "tea", "water"],
          },
          large: { type: "boolean" },
          ice: { type: "string", enum: ["regular", "light", "none"] },
          salt: { type: "string", enum: ["regular", "none"] },
          sauceSide: { type: "boolean" },
        },
        required: ["itemId"],
        additionalProperties: false,
      },
    },
    required: ["op"],
    additionalProperties: false,
  },
};
const attached = await tavus(
  `/pals/${process.env.LUCIA_PAL_ID}/tools`,
  undefined,
  "GET",
);
const list = Array.isArray(attached)
  ? attached
  : attached.data || attached.tools || [];
if (!list.some((t: { name: string }) => t.name === tool.name)) {
  const created = await tavus("/tools", {
    ...tool,
    origin: "llm",
    on_call: "silent",
    on_resolve: "generate_response",
    delivery: { app_message: true },
  });
  await tavus(`/pals/${process.env.LUCIA_PAL_ID}/tools`, {
    tool_ids: [created.tool_id],
  });
}
console.log(
  "Lucía configured with an independent bilingual restaurant persona and ordering tool. Existing assistants unchanged. Portrait and stock live face are separate assets.",
);
