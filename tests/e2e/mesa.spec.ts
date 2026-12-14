import { expect, test, type Page, type TestInfo } from "@playwright/test";

/** Mesas 1-20 são dos testes do cliente: exclusiva por teste e por aparelho. */
const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 0 : 10) + n;

async function entrar(page: Page, mesa: number, nome: string) {
  await page.goto(`/r/demo/mesa/${mesa}`);
  await page.getByLabel("Seu nome").fill(nome);
  await page.getByRole("button", { name: "Ver cardápio" }).click();
  await expect(page.getByText(`Mesa ${mesa} · Olá, ${nome}`)).toBeVisible();
}

test("pede o nome antes de mostrar o cardápio", async ({ page }, info) => {
  const mesa = mesaDo(info, 1);
  await page.goto(`/r/demo/mesa/${mesa}`);
  await page.getByRole("button", { name: "Ver cardápio" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Digite seu nome." })).toBeVisible();
  await page.getByLabel("Seu nome").fill("Ana");
  await page.getByRole("button", { name: "Ver cardápio" }).click();
  await expect(page.getByText(`Mesa ${mesa} · Olá, Ana`)).toBeVisible();
  await page.reload();
  await expect(page.getByText(`Mesa ${mesa} · Olá, Ana`)).toBeVisible(); // lembra do nome
  await page.goto(`/r/demo/mesa/${mesa}?novo=1`); // "Ver como cliente" do admin: sempre pede o nome
  await expect(page.getByLabel("Seu nome")).toBeVisible();
});

test("monta o pedido, envia e vê a conta com taxa de serviço", async ({ page }, info) => {
  await entrar(page, mesaDo(info, 2), "Ana");
  await page.getByRole("button", { name: "Bebidas" }).click();
  await page.getByRole("button", { name: "Adicionar Suco de laranja" }).click(); // sem adicionais: abre a folha para a observação
  const suco = page.getByRole("dialog", { name: "Suco de laranja" });
  await expect(suco.getByLabel("Observação")).toBeVisible();
  await suco.getByLabel("Observação").fill("sem gelo");
  await suco.getByRole("button", { name: /^Adicionar/ }).click();

  await page.getByRole("button", { name: "Lanches" }).click();
  await page.getByRole("button", { name: "Ver Smash duplo da casa" }).click();
  const folha = page.getByRole("dialog", { name: "Smash duplo da casa" });
  await folha.getByRole("checkbox", { name: /Bacon/ }).check();
  await folha.getByRole("button", { name: "Aumentar quantidade" }).click();
  await folha.getByLabel("Observação").fill("sem cebola");
  await folha.getByRole("button", { name: /adicionar/i }).click();

  const barra = page.getByRole("button", { name: /ver pedido/i });
  await expect(barra).toContainText("3");
  await expect(barra).toContainText("91,70"); // 11,90 + (34,90 + 5,00) × 2
  await barra.click();
  await page.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(page.getByRole("status")).toContainText("O garçom vai confirmar");
  await expect(barra).toBeHidden();

  await page.getByRole("button", { name: "Conta" }).click();
  const conta = page.getByRole("dialog", { name: "Conta da mesa" });
  await expect(conta).toContainText(/aguardando confirmação/i);
  await expect(conta).toContainText("sem cebola");
  await expect(conta.getByTestId("total")).toContainText("100,87"); // 91,70 + 10%
});

test("conta separa quem pediu em cada celular", async ({ page, browser }, info) => {
  const mesa = mesaDo(info, 3);
  await entrar(page, mesa, "Ana");
  await page.getByRole("button", { name: "Bebidas" }).click();
  await page.getByRole("button", { name: "Adicionar Suco de laranja" }).click();
  await page.getByRole("dialog", { name: "Suco de laranja" }).getByRole("button", { name: /^Adicionar/ }).click();
  await page.getByRole("button", { name: /ver pedido/i }).click();
  await page.getByRole("button", { name: /enviar pedido/i }).click();

  const outroCelular = await (await browser.newContext()).newPage();
  await entrar(outroCelular, mesa, "Bruno");
  await outroCelular.getByRole("button", { name: "Bebidas" }).click();
  await outroCelular.getByRole("button", { name: "Adicionar Limonada suíça" }).click();
  await outroCelular.getByRole("dialog", { name: "Limonada suíça" }).getByRole("button", { name: /^Adicionar/ }).click();
  await outroCelular.getByRole("button", { name: /ver pedido/i }).click();
  await outroCelular.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(outroCelular.getByRole("status")).toContainText("Pedido enviado");

  await page.getByRole("button", { name: "Conta" }).click();
  const conta = page.getByRole("dialog", { name: "Conta da mesa" });
  await expect(conta).not.toContainText("Limonada");
  await conta.getByRole("button", { name: "Mesa toda" }).click();
  await expect(conta).toContainText("Bruno");
  await expect(conta).toContainText("Limonada suíça");
});

test("chama o garçom e pede a conta", async ({ page }, info) => {
  await entrar(page, mesaDo(info, 4), "Ana");
  await page.getByRole("button", { name: "Chamar garçom" }).click();
  const confirmar = page.getByRole("dialog", { name: "Chamar o garçom?" });
  await confirmar.getByRole("button", { name: "Cancelar" }).click();
  await expect(confirmar).toBeHidden(); // tocou sem querer: nada é enviado
  await page.getByRole("button", { name: "Chamar garçom" }).click();
  await confirmar.getByRole("button", { name: "Sim, chamar" }).click();
  await expect(page.getByRole("status")).toContainText("Garçom chamado");
  await page.getByRole("button", { name: "Conta" }).click();
  await page.getByRole("button", { name: "Pedir a conta" }).click();
  await expect(page.getByRole("status")).toContainText("Conta solicitada");
});

test("com a gaveta aberta, o cardápio atrás fica inativo", async ({ page }, info) => {
  await entrar(page, mesaDo(info, 6), "Ana");
  await page.getByRole("button", { name: "Ver Smash duplo da casa" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const atras = page.getByRole("button", { name: "Adicionar Frango crocante" });
  await atras.evaluate((el: HTMLElement) => el.focus());
  await expect(atras).not.toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await atras.evaluate((el: HTMLElement) => el.focus());
  await expect(atras).toBeFocused();
});

test("suco com sabores: escolhe até 2, esgotado não entra e cobra o mais caro", async ({ page }, info) => {
  await entrar(page, mesaDo(info, 7), "Leo");
  await page.getByRole("button", { name: "Bebidas" }).click();
  await page.getByRole("button", { name: "Adicionar Suco natural" }).click(); // tem sabor: abre a gaveta
  const folha = page.getByRole("dialog", { name: "Suco natural" });
  await expect(folha.getByRole("group", { name: /Sabor/ })).toContainText("Escolha até 2");
  await expect(folha.getByRole("checkbox", { name: /Maracujá/ })).toBeDisabled();
  await expect(folha.getByRole("button", { name: "Escolha: Sabor" })).toBeDisabled();
  await folha.getByRole("checkbox", { name: /Laranja/ }).check();
  await folha.getByRole("checkbox", { name: /Morango/ }).check();
  await expect(folha.getByRole("checkbox", { name: /Abacaxi/ })).toBeDisabled();
  await folha.getByRole("button", { name: /adicionar/i }).click();

  await page.getByRole("button", { name: /ver pedido/i }).click();
  const carrinho = page.getByRole("dialog", { name: "Seu pedido" });
  await expect(carrinho).toContainText("Sabor: Laranja");
  await expect(carrinho).toContainText("Sabor: Morango");
  await expect(carrinho).toContainText("13,90"); // 11,90 + 2,00 do Morango
  await page.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(page.getByRole("status")).toContainText("O garçom vai confirmar");
});

test("busca e categorias funcionam", async ({ page }, info) => {
  await entrar(page, mesaDo(info, 5), "Ana");
  await page.getByRole("searchbox", { name: "Buscar no cardápio" }).fill("suica");
  await expect(page.getByRole("heading", { name: "Limonada suíça" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Smash duplo da casa" })).toBeHidden();
});

test("mesa inexistente mostra aviso", async ({ page }) => {
  await page.goto("/r/demo/mesa/999");
  await expect(page.getByRole("heading", { name: "Mesa não encontrada" })).toBeVisible();
});

test("a mesa não tem rolagem lateral", async ({ page }) => {
  await page.goto("/r/demo/mesa/12");
  await expect(page.getByRole("heading").first()).toBeVisible();
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
});

test("cardápio contínuo: rolar troca a aba e a aba rola até a categoria", async ({ page }, info) => {
  await entrar(page, mesaDo(info, 6), "Ana");
  const bebidas = page.getByRole("button", { name: "Bebidas" });
  await expect(page.getByRole("heading", { name: "Bebidas", level: 2 })).toBeAttached();
  await page.getByRole("region", { name: "Bebidas" }).evaluate((el) => el.scrollIntoView());
  await expect(bebidas).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.getByRole("button", { name: "Lanches" })).toHaveAttribute("aria-pressed", "true");
  await bebidas.click();
  await expect(page.getByRole("heading", { name: "Bebidas", level: 2 })).toBeInViewport();
});

test("a aba ativa continua visível quando a rolagem chega nas últimas categorias", async ({ page }, info) => {
  await entrar(page, mesaDo(info, 7), "Ana");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const ativa = page.locator('nav button[aria-pressed="true"]');
  await expect(ativa).toHaveCount(1);
  await expect(ativa).toBeInViewport({ ratio: 1 });
});
