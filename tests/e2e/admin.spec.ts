import { expect, test, type Page, type TestInfo } from "@playwright/test";

/** Mesas 41-50 são dos testes do admin. Nomes únicos por aparelho, pois o estado é compartilhado. */
const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 40 : 45) + n;
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

async function entrarNoAdmin(page: Page) {
  await page.goto("/equipe/entrar");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/r\/demo\/admin$/); // o admin cai direto no painel dele
}

test("admin cria categoria e produto com foto; cliente vê; esgotado some do cardápio", async ({ page, browser }, info) => {
  const categoria = `Saladas ${info.project.name}`;
  const produto = `Salada ${info.project.name}`;
  await entrarNoAdmin(page);

  await page.getByRole("button", { name: "+ Nova categoria" }).click();
  await page.getByLabel("Nome da categoria").fill(categoria);
  await page.getByRole("button", { name: "Salvar categoria" }).click();
  await expect(page.getByRole("heading", { name: categoria })).toBeVisible();

  await page.getByRole("button", { name: `+ Produto em ${categoria}` }).click();
  await page.getByLabel("Nome", { exact: true }).fill(produto);
  await page.getByLabel("Preço (R$)").fill("27,50");
  await page.locator('input[type="file"]').setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByText("Trocar foto")).toBeVisible();
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await expect(page.getByRole("button", { name: `Editar ${produto}` })).toContainText("R$ 27,50");

  const cliente = await (await browser.newContext()).newPage();
  await cliente.goto(`/r/demo/mesa/${mesaDo(info, 1)}`);
  await cliente.getByLabel("Seu nome").fill("Ana");
  await cliente.getByRole("button", { name: "Ver cardápio" }).click();
  await cliente.getByRole("button", { name: categoria }).click();
  await expect(cliente.getByRole("heading", { name: produto })).toBeVisible();
  await expect(cliente.getByRole("img", { name: produto })).toBeVisible();
  await expect(cliente.getByText("R$ 27,50")).toBeVisible();

  await page.getByRole("button", { name: `Editar ${produto}` }).click();
  await page.getByLabel("Disponível").uncheck();
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await expect(page.getByRole("button", { name: `Editar ${produto}` })).toContainText("Esgotado");

  await cliente.reload();
  await cliente.getByRole("button", { name: categoria }).click();
  await expect(cliente.getByRole("heading", { name: produto })).toHaveCount(0);
});

test("QR Codes: um por mesa, apontando para a mesa certa", async ({ page }) => {
  await entrarNoAdmin(page);
  await page.getByRole("tab", { name: "Mesas" }).click();
  const total = Number(await page.getByLabel("Quantas mesas o restaurante tem?").inputValue());
  await page.goto("/r/demo/admin/qrcodes");
  await expect(page.getByRole("heading", { name: `QR Codes · ${total} mesas` })).toBeVisible();
  await expect(page.locator("li svg")).toHaveCount(total);
  await expect(page.getByLabel("QR da mesa 7")).toContainText("Mesa 7");
});

test("equipe: dá acesso com senha provisória e remove", async ({ page }, info) => {
  const email = `garcom-${info.project.name}@exemplo.com`;
  await entrarNoAdmin(page);
  await page.getByRole("tab", { name: "Equipe" }).click();
  const aba = page.getByRole("tabpanel", { name: "Equipe" }); // a tela de login fica guardada (oculta) pelo Next
  await aba.getByLabel("E-mail").fill(email);
  await aba.getByLabel("Função").selectOption("garcom");
  await page.getByRole("button", { name: "Dar acesso" }).click();
  await expect(page.getByText(`Conta criada para ${email}`)).toBeVisible();
  const linha = page.getByRole("listitem").filter({ hasText: email });
  await expect(linha).toContainText("Garçom");
  await linha.getByRole("button", { name: "Remover" }).click();
  await linha.getByRole("button", { name: "Confirmar" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: email })).toHaveCount(0);
});

test("o painel do admin cabe no celular", async ({ page }) => {
  await entrarNoAdmin(page);
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(page.viewportSize()!.width);
});
