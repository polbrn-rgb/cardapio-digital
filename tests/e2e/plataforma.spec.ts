import { expect, test, type Page } from "@playwright/test";

async function entrar(page: Page, url = "/equipe/entrar") {
  await page.goto(url);
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
}

test("depois do login a pessoa escolhe a área e cada botão leva à tela certa", async ({ page }) => {
  await entrar(page);
  await expect(page).toHaveURL(/\/equipe$/);
  for (const area of ["Administrador", "Cozinha", "Garçom"]) await expect(page.getByRole("link", { name: new RegExp(area) })).toBeVisible();
  await page.getByRole("link", { name: /Cozinha/ }).click();
  await expect(page.getByRole("heading", { name: "Cozinha", level: 1 })).toBeVisible();
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("dono cria restaurante com admin, registra pagamento e bloqueia", async ({ page }, info) => {
  const nome = `Bar Teste ${info.project.name}`;
  await entrar(page, "/plataforma");
  await expect(page).toHaveURL(/\/plataforma$/);

  await page.getByLabel("Nome do restaurante").fill(nome);
  await expect(page.getByLabel("Endereço (/r/…)")).toHaveValue(`bar-teste-${info.project.name}`);
  await page.getByLabel("E-mail do administrador").fill(`admin-${info.project.name}@exemplo.com`);
  await page.getByLabel("Primeiro vencimento").fill("2020-01-01"); // já vencido há muito tempo
  await page.getByRole("button", { name: "Criar restaurante" }).click();
  await expect(page.getByText(`Conta criada para admin-${info.project.name}@exemplo.com`)).toBeVisible();

  const cartao = page.getByRole("listitem", { name: nome });
  await expect(cartao.getByText("Bloqueada")).toBeVisible();
  await cartao.getByRole("button", { name: "+1 mês pago" }).click();
  await cartao.getByRole("button", { name: "Confirmar pagamento" }).click();
  await expect(cartao.getByText("Em dia")).toBeVisible();

  await cartao.getByRole("button", { name: "Bloquear" }).click();
  await cartao.getByRole("button", { name: "Confirmar" }).click();
  await expect(cartao.getByText("Bloqueada")).toBeVisible();
  await expect(cartao.getByRole("button", { name: "Desbloquear" })).toBeVisible();
});

test("sem login, o painel do dono pede para entrar", async ({ page }) => {
  await page.goto("/plataforma");
  await expect(page).toHaveURL(/\/equipe\/entrar\?volta=\/plataforma/);
});
