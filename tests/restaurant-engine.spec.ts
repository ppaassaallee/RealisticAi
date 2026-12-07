import { test, expect } from "@playwright/test";
import { validateLine, voiceResult } from "../experiences/lucia/store";
import { unitPrice, menu } from "../experiences/lucia/menu";
test("plain, paid extras, quantity and combo sizes have deterministic prices", () => {
  const line = validateLine({
    itemId: "classic",
    plain: true,
    extra: ["cheese", "cheese"],
    quantity: 2,
  });
  expect(line.extra).toEqual(["cheese"]);
  expect(unitPrice(line) * line.quantity).toBe(1790);
  expect(
    unitPrice(
      validateLine({
        itemId: "crispy",
        combo: true,
        large: true,
        drink: "lemonade",
      }),
    ),
  ).toBe(1340);
  expect(() => validateLine({ itemId: "water", large: true })).toThrow();
  expect(() => validateLine({ itemId: "garden", extra: ["patty"] })).toThrow();
  expect(() =>
    validateLine({ itemId: "classic", remove: ["onion"], extra: ["onion"] }),
  ).toThrow();
  expect(() => validateLine({ itemId: "classic", quantity: -1 })).toThrow();
});
test("full menu and large order tool responses fit the live message budget", () => {
  const lines = Array.from({ length: 30 }, () =>
    validateLine({
      itemId: "classic",
      remove: ["onion"],
      extra: ["cheese", "bacon", "avocado", "pickles"],
      combo: true,
      quantity: 2,
    }),
  );
  const result = voiceResult({
    lines,
    total: 100000,
    revision: 30,
    service: "takeaway",
    allergy: false,
  });
  const envelope = {
    message_type: "conversation",
    event_type: "conversation.tool_result",
    conversation_id: "c".repeat(40),
    properties: {
      tool_call_id: "t".repeat(60),
      output: JSON.stringify(result),
      status: "success",
    },
  };
  expect(Buffer.byteLength(JSON.stringify(envelope))).toBeLessThan(4096);
  expect(result.lineIndex).toHaveLength(30);
  const catalog = {
    menu: menu.map((i) => ({ id: i.id, en: i.en, es: i.es, cents: i.cents })),
  };
  expect(
    Buffer.byteLength(
      JSON.stringify({
        ...envelope,
        properties: { ...envelope.properties, output: JSON.stringify(catalog) },
      }),
    ),
  ).toBeLessThan(4096);
});
