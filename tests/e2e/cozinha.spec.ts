import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";

/** Mesas 21-30 são dos testes da cozinha. */
const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 20 : 25) + n;

async function entrarNaCozinha(page: Page) {
  await page.goto("/r/demo/cozinha");
  await expect(page).toHaveURL(/\/equipe\/entrar/);
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Cozinha" })).toBeVisible();
}

async function clienteNaMesa(browser: Browser, mesa: number, nome: string) {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/r/demo/mesa/${mesa}`);
  await page.getByLabel("Seu nome").fill(nome);
  await page.getByRole("button", { name: "Ver cardápio" }).click();
  await expect(page.getByText(`Olá, ${nome}`)).toBeVisible();
  return page;
}

async function pedir(cliente: Page, produto: string, categoria = "Lanches") {
  await cliente.getByRole("button", { name: categoria }).click();
  await cliente.getByRole("button", { name: `Adicionar ${produto}` }).click();
  await cliente.getByRole("dialog", { name: produto }).getByRole("button", { name: /^Adicionar/ }).click();
  await cliente.getByRole("button", { name: /ver pedido/i }).click();
  await cliente.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(cliente.getByRole("status")).toContainText("Pedido enviado");
}

test("login errado mostra erro", async ({ page }) => {
  await page.goto("/equipe/entrar");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("errada");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "E-mail ou senha incorretos." })).toBeVisible();
});

test("pedido chega na cozinha, mesa é confirmada e o próximo entra direto", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 1);
  await entrarNaCozinha(page);
  const cliente = await clienteNaMesa(browser, mesa, "Ana");
  await pedir(cliente, "Veggie de grão-de-bico");

  const cartao = page.getByRole("article", { name: `Pedido da mesa ${mesa}` });
  await expect(cartao).toContainText("1× Veggie de grão-de-bico", { timeout: 10_000 });
  await expect(cartao).toContainText("Ana");
  await cartao.getByRole("button", { name: "Confirmar mesa" }).click();
  await expect(cartao.getByRole("button", { name: "Pronto" })).toBeVisible();

  await pedir(cliente, "Suco de laranja", "Bebidas");
  await expect(cliente.getByRole("status")).toContainText("Pedido enviado para a cozinha!");
  await expect(page.getByRole("article", { name: `Pedido da mesa ${mesa}` })).toHaveCount(2, { timeout: 10_000 });

  await page.getByRole("article", { name: `Pedido da mesa ${mesa}` }).first().getByRole("button", { name: "Pronto" }).click();
  await expect(page.getByRole("article", { name: `Pedido da mesa ${mesa}` })).toHaveCount(1);
});

test("chamado de garçom aparece na faixa e sai ao atender", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 2);
  await entrarNaCozinha(page);
  const cliente = await clienteNaMesa(browser, mesa, "Bruno");
  await cliente.getByRole("button", { name: "Chamar garçom" }).click();
  await cliente.getByRole("button", { name: "Sim, chamar" }).click();

  const faixa = page.getByRole("region", { name: "Chamados das mesas" });
  const atender = faixa.getByRole("button", { name: `Atendido: mesa ${mesa} (Garçom)` });
  await expect(atender).toBeVisible({ timeout: 10_000 });
  await atender.click();
  await expect(atender).toBeHidden();
});

test("a tela da cozinha cabe no celular", async ({ page }) => {
  await entrarNaCozinha(page);
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
  await expect(page.getByRole("button", { name: "Sair" })).toBeInViewport();
});

test("sair volta para o login", async ({ page }) => {
  await entrarNaCozinha(page);
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/equipe\/entrar/);
  await page.goto("/r/demo/cozinha");
  await expect(page).toHaveURL(/\/equipe\/entrar/);
});

test("combo: cliente escolhe acompanhamento e bebida, e a cozinha vê as escolhas", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 5);
  await entrarNaCozinha(page);
  const cliente = await clienteNaMesa(browser, mesa, "Caio");
  await cliente.getByRole("button", { name: "Combos" }).click();
  await cliente.getByRole("button", { name: "Adicionar Combo Smash" }).click();
  const gaveta = cliente.getByRole("dialog");
  await expect(gaveta.getByRole("button", { name: /Escolha: Acompanhamento, Bebida/ })).toBeDisabled();
  await gaveta.getByText("Onion rings").click();
  await gaveta.getByRole("radio", { name: "Suco natural" }).click(); // abre os sabores do suco logo abaixo
  await expect(gaveta.getByRole("button", { name: /Escolha: Sabor · Suco natural/ })).toBeDisabled();
  await gaveta.getByText("Abacaxi com hortelã").click();
  await gaveta.getByText("Limonada suíça").click(); // trocou a bebida: o sabor some
  await expect(gaveta.getByRole("group", { name: /Sabor/ })).toHaveCount(0);
  await gaveta.getByRole("radio", { name: "Suco natural" }).click(); // voltou: o sabor escolhido continua marcado
  await expect(gaveta.getByRole("checkbox", { name: /Abacaxi com hortelã/ })).toBeChecked();
  await gaveta.getByRole("button", { name: /Adicionar/ }).click();
  await cliente.getByRole("button", { name: /ver pedido/i }).click();
  await expect(cliente.getByRole("dialog")).toContainText("Bebida: Suco natural");
  await cliente.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(cliente.getByRole("status")).toContainText("Pedido enviado");

  const cartao = page.getByRole("article", { name: `Pedido da mesa ${mesa}` });
  await expect(cartao).toContainText("1× Combo Smash", { timeout: 10_000 });
  await expect(cartao).toContainText("Acompanhamento: Onion rings");
  await expect(cartao).toContainText("Bebida: Suco natural");
  await expect(cartao).toContainText("Sabor: Abacaxi com hortelã");
});
