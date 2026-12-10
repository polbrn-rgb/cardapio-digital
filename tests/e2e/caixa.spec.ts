import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";

/** Mesas 61-70 são dos testes do caixa. */
const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 60 : 65) + n;

async function entrarNoCaixa(page: Page) {
  await page.goto("/r/demo/caixa");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Caixa" })).toBeVisible();
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(page.viewportSize()!.width); // sem rolagem lateral no celular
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
}

test("caixa recebe em dinheiro com troco e Pix, fecha a mesa e vê o fechamento do dia", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 1);
  await clientePede(browser, mesa, "Ana", "Suco de laranja");
  await clientePede(browser, mesa, "Bruno", "Limonada suíça");
  await entrarNoCaixa(page);

  await page.getByRole("button", { name: new RegExp(`^Mesa ${mesa}\\b`) }).click();
  const conta = page.getByRole("dialog", { name: `Mesa ${mesa}` });
  await expect(conta.getByRole("region", { name: "Resumo" })).toContainText("27,28");

  // Ana paga a parte dela (13,09) com R$ 50
  await conta.getByRole("button", { name: "Dinheiro" }).click();
  await conta.getByRole("button", { name: "Ana", exact: true }).click();
  await conta.getByLabel("Dinheiro recebido (para o troco)").fill("50");
  await expect(conta.getByTestId("troco")).toHaveText(/36,91/);
  await conta.getByRole("button", { name: /^Receber R\$/ }).click();
  await expect(conta.getByTestId("falta")).toHaveText(/14,19/);

  // Bruno paga o resto no Pix (já vem preenchido)
  await conta.getByRole("button", { name: "Pix" }).click();
  await conta.getByRole("button", { name: /Receber R\$\s14,19/ }).click();
  await conta.getByRole("button", { name: "Fechar mesa" }).click();
  await expect(page.getByRole("button", { name: new RegExp(`^Mesa ${mesa}\\b`) })).toBeHidden();

  await page.getByRole("button", { name: "Fechamento" }).click();
  const dia = page.getByRole("dialog", { name: "Fechamento de hoje" });
  await expect(dia.getByTestId("total-dia")).not.toHaveText(/R\$\s0,00/);
});

test("impressora: escolhe papel e imprime a conta pela janela do navegador", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 2);
  await clientePede(browser, mesa, "Caio", "Suco de laranja");
  await entrarNoCaixa(page);
  await page.getByRole("button", { name: "Impressora" }).click();
  const config = page.getByRole("dialog", { name: "Impressora do caixa" });
  await config.getByRole("button", { name: "58 mm" }).click();
  await expect(config.getByRole("button", { name: "58 mm" })).toHaveAttribute("aria-pressed", "true");
  await config.getByRole("button", { name: "Fechar", exact: true }).click();

  // o cupom vai para um iframe com a página no tamanho do papel (guardamos o HTML antes de ele sumir)
  await page.evaluate(() => new MutationObserver((mudancas) => mudancas.flatMap((m) => [...m.addedNodes]).forEach((n) => {
    if (n instanceof HTMLIFrameElement) (window as unknown as { cupom: string }).cupom = n.srcdoc;
  })).observe(document.body, { childList: true }));
  await page.getByRole("button", { name: new RegExp(`^Mesa ${mesa}\\b`) }).click();
  await page.getByRole("dialog", { name: `Mesa ${mesa}` }).getByRole("button", { name: "Imprimir conta" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { cupom?: string }).cupom ?? "")).toContain("CONFERENCIA DE CONTA");
  const cupom = await page.evaluate(() => (window as unknown as { cupom: string }).cupom);
  expect(cupom).toContain("size: 58mm auto");
  expect(cupom).toContain(`Mesa ${mesa}`);
  expect(cupom).toContain("NAO E DOCUMENTO FISCAL");

  // depois de imprimir, a tela continua respondendo (antes, os toques paravam de funcionar)
  await page.getByRole("dialog", { name: `Mesa ${mesa}` }).getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Impressora" }).click();
  await config.getByRole("button", { name: "Imprimir teste" }).click();
  await expect(config.getByRole("status")).toHaveText("Teste enviado.");
  await config.getByRole("button", { name: "80 mm" }).click();
  await expect(config.getByRole("button", { name: "80 mm" })).toHaveAttribute("aria-pressed", "true");
  await config.getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(config).toBeHidden();
  await page.getByRole("button", { name: "Fechamento" }).click();
  await expect(page.getByRole("dialog", { name: "Fechamento de hoje" }).getByTestId("total-dia")).toBeVisible();
});
