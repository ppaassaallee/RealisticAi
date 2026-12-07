import { test, expect } from "@playwright/test";
test("bilingual menu, customized combo, edit and confirmed demo ticket", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/lucia");
  await page.getByRole("button", { name: /Classic Smash/ }).click();
  const modal = page.getByRole("dialog", { name: "Customize your order" });
  await modal.getByRole("button", { name: "No Onion", exact: true }).click();
  await modal
    .getByRole("button", { name: "Pickles free", exact: true })
    .click();
  await modal.getByLabel("Make it a combo").check();
  await modal.getByLabel("Choose your drink").selectOption("zero");
  await modal.getByRole("button", { name: /Add to order/ }).click();
  await expect(page.locator(".rest-cart")).toContainText("$11.90");
  await expect(page.locator(".rest-cart")).toContainText("No Onion");
  await page.getByRole("button", { name: "Switch to Spanish" }).click();
  await expect(page.locator(".rest-cart")).toContainText("Sin Cebolla");
  await page.getByRole("button", { name: "Editar", exact: true }).click();
  await page.getByRole("spinbutton", { name: "Cantidad" }).fill("2");
  await page.getByRole("button", { name: /Guardar cambios/ }).click();
  await expect(page.locator(".rest-cart")).toContainText("$23.80");
  await page
    .getByRole("button", { name: "Revisar pedido", exact: true })
    .click();
  await page.getByRole("button", { name: "Confirmar pedido demo" }).click();
  await expect(page.locator(".rest-ticket")).toContainText("BB-");
  expect(errors).toEqual([]);
});
test("server validates modifiers, prices, isolation, allergy and stale review", async ({
  request,
  baseURL,
}) => {
  const send = (data: unknown) =>
    request.post("/api/lucia", { data, headers: { origin: baseURL! } });
  await send({ action: "session", language: "en" });
  let r = await send({
    action: "order",
    args: {
      op: "add",
      line: { itemId: "classic", plain: true, extra: ["cheese"], quantity: 2 },
    },
  });
  expect(r.ok()).toBeTruthy();
  expect((await r.json()).total).toBe(1790);
  r = await send({
    action: "order",
    args: { op: "add", line: { itemId: "water", combo: true } },
  });
  expect(r.status()).toBe(400);
  r = await send({
    action: "order",
    args: { op: "add", line: { itemId: "classic", cents: 1 } },
  });
  expect(r.status()).toBe(400);
  r = await send({ action: "tool", name: "bankingJourney", args: {} });
  expect(r.status()).toBe(400);
  r = await send({ action: "order", args: { op: "review" } });
  const revision = (await r.json()).revision;
  await send({ action: "order", args: { op: "service", service: "dine-in" } });
  r = await send({ action: "checkout", revision });
  expect(r.status()).toBe(400);
  await send({ action: "order", args: { op: "allergy", allergy: true } });
  r = await send({ action: "order", args: { op: "review" } });
  expect(r.status()).toBe(400);
  r = await send({ action: "order", args: { op: "allergy", allergy: false } });
  expect(r.status()).toBe(400);
  await send({ action: "end" });
});
test("three assistants, all frames, and mobile fit without starting voice", async ({
  page,
}) => {
  let paid = 0;
  page.on("request", (r) => {
    if (r.method() === "POST") {
      try {
        if (r.postDataJSON()?.action === "avatar") paid++;
      } catch {}
    }
  });
  await page.goto("/platform");
  await expect(
    page.getByRole("heading", { name: /Three assistants/ }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Open Lucía demo", exact: true })
    .click();
  for (const name of ["Tablet", "Web chat", "Kiosk"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".device-preview")).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page
    .getByRole("link", { name: "Alex · Healthcare", exact: true })
    .click();
  await expect(page).toHaveURL(/\/kiosk$/);
  expect(paid).toBe(0);
});
