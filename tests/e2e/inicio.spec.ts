import { expect, test } from "@playwright/test";

test("página inicial é o site Zero Espera, com entrada para a equipe", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Zero Espera/);
  await page.getByRole("link", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Área da equipe" })).toBeVisible();
});

test("página não tem rolagem horizontal", async ({ page }) => {
  await page.goto("/");
  const larguraExtra = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(larguraExtra).toBeLessThanOrEqual(0);
});

test("o app instalado é o Zero Espera e abre no login da equipe", async ({ page, request }) => {
  await page.goto("/");
  expect(await page.locator('link[rel="manifest"]').getAttribute("href")).toBe("/manifest.webmanifest");
  const manifesto = await (await request.get("/manifest.webmanifest")).json();
  expect(manifesto).toMatchObject({ short_name: "Zero Espera", start_url: "/equipe" });
  for (const icone of manifesto.icons) expect((await request.get(icone.src)).ok()).toBe(true);
});

test("/demo não existe mais", async ({ request }) => {
  expect((await request.get("/demo")).status()).toBe(404);
});
