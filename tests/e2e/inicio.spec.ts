import { expect, test } from "@playwright/test";

test("página inicial abre no celular", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Cardápio Digital" })).toBeVisible();
});

test("página não tem rolagem horizontal", async ({ page }) => {
  await page.goto("/");
  const larguraExtra = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(larguraExtra).toBeLessThanOrEqual(0);
});

test("manifest do PWA está disponível", async ({ request }) => {
  const resposta = await request.get("/manifest.webmanifest");
  expect(resposta.ok()).toBeTruthy();
  expect((await resposta.json()).short_name).toBe("Cardápio");
});
