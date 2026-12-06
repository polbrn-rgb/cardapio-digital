import { expect, test } from "@playwright/test";

test("a mesa tem o app do cliente; as telas da equipe usam o app Zero Espera", async ({ page, request }) => {
  await page.goto("/r/demo/mesa/55");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(href).toBe("/r/demo/manifesto?tela=mesa-55");
  const manifesto = await (await request.get(href!)).json();
  expect(manifesto.start_url).toBe("/r/demo/mesa/55");
  for (const icone of manifesto.icons) expect((await request.get(icone.src)).ok()).toBe(true);
  await page.goto("/equipe/entrar");
  expect(await page.locator('link[rel="manifest"]').getAttribute("href")).toBe("/manifest.webmanifest");
});

test("sem internet mostra um aviso em vez de erro do navegador", async ({ page, context }) => {
  await page.goto("/equipe/entrar");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // agora a página já é controlada pelo service worker
  await context.setOffline(true);
  await page.goto("/r/demo/mesa/56").catch(() => {});
  await expect(page.getByRole("heading", { name: "Sem internet" })).toBeVisible();
  await context.setOffline(false);
});
