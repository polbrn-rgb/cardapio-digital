import { expect, test, type TestInfo } from "@playwright/test";

/** Mesas 51-60 são dos testes de idioma e acessibilidade. */
const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 50 : 55) + n;

test("o cliente troca o idioma e o app lembra a escolha", async ({ page }, info) => {
  const mesa = mesaDo(info, 1);
  await page.goto(`/r/demo/mesa/${mesa}`);
  await page.getByLabel("Idioma").selectOption("en");
  await expect(page.getByText("What should we call you?", { exact: false })).toBeVisible();
  await page.getByLabel("Your name").fill("John");
  await page.getByRole("button", { name: "See the menu" }).click();
  await expect(page.getByText(`Table ${mesa} · Hi, John`)).toBeVisible();
  await page.getByRole("button", { name: "Add Suco de laranja" }).or(page.getByRole("button", { name: "Bebidas" })).first().click();
  await page.getByRole("button", { name: "Add Suco de laranja" }).click();
  await page.getByRole("dialog", { name: "Suco de laranja" }).getByRole("button", { name: /^Add/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Suco de laranja added" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "View order" }).or(page.getByRole("button", { name: "Bill" })).first()).toBeVisible();
  await expect(page.locator("[lang=en]").first()).toBeVisible();
});

test("abre no idioma do celular quando o restaurante oferece", async ({ browser }, info) => {
  const page = await (await browser.newContext({ locale: "es-AR" })).newPage();
  await page.goto(`/r/demo/mesa/${mesaDo(info, 2)}`);
  await expect(page.getByRole("button", { name: "Ver la carta" })).toBeVisible();
  await expect(page.getByText(`Mesa ${mesaDo(info, 2)}`, { exact: true })).toBeVisible();
});
