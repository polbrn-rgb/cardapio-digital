import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/demo");
});

test("mostra o cardápio da mesa", async ({ page }) => {
  await expect(page.getByText("Mesa 12 · Olá, Ana")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Smash duplo da casa" })).toBeVisible();
});

test("adicionar itens atualiza a barra do pedido", async ({ page }) => {
  const adicionar = page.getByRole("button", { name: "Adicionar Smash duplo da casa" });
  await adicionar.click();
  await adicionar.click();
  const barra = page.getByRole("button", { name: /ver pedido/i });
  await expect(barra).toContainText("2");
  await expect(barra).toContainText("69,80");
});

test("trocar de categoria mostra outros produtos", async ({ page }) => {
  await page.getByRole("button", { name: "Bebidas" }).click();
  await expect(page.getByRole("heading", { name: "Suco de laranja" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Smash duplo da casa" })).toBeHidden();
});

test("a busca encontra em qualquer categoria", async ({ page }) => {
  await page.getByRole("searchbox", { name: "Buscar no cardápio" }).fill("suica");
  await expect(page.getByRole("heading", { name: "Limonada suíça" })).toBeVisible();
});

test("não tem rolagem horizontal", async ({ page }) => {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
});
