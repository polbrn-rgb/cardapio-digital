import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";

/** Mesas 31-40 são dos testes do garçom. */
const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 30 : 35) + n;

async function entrarComoGarcom(page: Page) {
  await page.goto("/r/demo/garcom");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Garçom" })).toBeVisible();
}

async function clientePede(browser: Browser, mesa: number, nome: string, produto: string) {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/r/demo/mesa/${mesa}`);
  await page.getByLabel("Seu nome").fill(nome);
  await page.getByRole("button", { name: "Ver cardápio" }).click();
  await page.getByRole("button", { name: "Bebidas" }).click();
  await page.getByRole("button", { name: `Adicionar ${produto}` }).click();
  await page.getByRole("dialog", { name: produto }).getByRole("button", { name: /^Adicionar/ }).click();
  await page.getByRole("button", { name: /ver pedido/i }).click();
  await page.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(page.getByRole("status")).toContainText("Pedido enviado");
  return page;
}

test("garçom confirma a mesa, vê a conta por pessoa e fecha", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 1);
  await entrarComoGarcom(page);
  await clientePede(browser, mesa, "Ana", "Suco de laranja");
  const bruno = await clientePede(browser, mesa, "Bruno", "Limonada suíça");

  const confirmar = page.getByRole("article", { name: `Confirmar mesa ${mesa}` });
  await expect(confirmar).toContainText("Ana, Bruno", { timeout: 10_000 });
  await confirmar.getByRole("button", { name: "Confirmar mesa" }).click();
  await expect(confirmar).toBeHidden();

  await bruno.getByRole("button", { name: "Conta" }).click();
  await bruno.getByRole("button", { name: "Pedir a conta" }).click();
  const chamado = page.getByRole("article", { name: `Chamado da mesa ${mesa}` });
  await expect(chamado).toContainText("Pediu a conta", { timeout: 10_000 });

  await page.getByRole("button", { name: new RegExp(`^Mesa ${mesa}\\b`) }).click();
  const conta = page.getByRole("dialog", { name: `Conta da mesa ${mesa}` });
  await expect(conta.getByRole("region", { name: "Ana" })).toContainText("13,09"); // 11,90 + 10%
  await expect(conta.getByRole("region", { name: "Bruno" })).toContainText("14,19"); // 12,90 + 10%
  await expect(conta.getByTestId("total-mesa")).toHaveText(/27,28/);

  await conta.getByRole("button", { name: "Fechar mesa" }).click();
  await conta.getByRole("button", { name: "Toque de novo para fechar" }).click();
  await expect(page.getByRole("button", { name: new RegExp(`^Mesa ${mesa}\\b`) })).toBeHidden();
  await expect(chamado).toBeHidden(); // fechar a mesa atende o pedido de conta
});

test("chamado de garçom aparece e some ao atender", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 2);
  await entrarComoGarcom(page);
  const cliente = await clientePede(browser, mesa, "Caio", "Suco de laranja");
  await cliente.getByRole("button", { name: "Chamar garçom" }).click();
  await cliente.getByRole("button", { name: "Sim, chamar" }).click();
  const chamado = page.getByRole("article", { name: `Chamado da mesa ${mesa}` });
  await expect(chamado).toContainText("Chamou o garçom", { timeout: 10_000 });
  await chamado.getByRole("button", { name: "Atendido" }).click();
  await expect(chamado).toBeHidden();
});

test("cozinha marca pronto, garçom vê o pedido e marca entregue", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 3);
  await entrarComoGarcom(page);
  await clientePede(browser, mesa, "Davi", "Suco de laranja");
  await page.getByRole("article", { name: `Confirmar mesa ${mesa}` }).getByRole("button", { name: "Confirmar mesa" }).click({ timeout: 10_000 });

  const cozinha = await page.context().newPage(); // mesmo login, outra aba
  await cozinha.goto("/r/demo/cozinha");
  await cozinha.getByRole("article", { name: `Pedido da mesa ${mesa}` }).getByRole("button", { name: "Pronto" }).click({ timeout: 10_000 });

  const pronto = page.getByRole("article", { name: `Pedido pronto da mesa ${mesa}` });
  await expect(pronto).toContainText("1× Suco de laranja", { timeout: 10_000 });
  await expect(pronto).toContainText("Davi");
  await pronto.getByRole("button", { name: "Entregue" }).click();
  await expect(pronto).toBeHidden();
});

test("navega entre garçom e cozinha", async ({ page }) => {
  await entrarComoGarcom(page);
  await page.getByRole("link", { name: "Cozinha" }).click();
  await expect(page.getByRole("heading", { name: "Cozinha" })).toBeVisible();
  await page.getByRole("link", { name: "Garçom" }).click();
  await expect(page.getByRole("heading", { name: "Garçom" })).toBeVisible();
});
