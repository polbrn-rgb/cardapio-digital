import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";

/** Mesas 71-80 são dos testes de computador. */
const MESA_CAIXA = 71;

async function entrar(page: Page) {
  await page.goto("/equipe/entrar");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/equipe$/);
}

async function clientePede(browser: Browser, mesa: number, nome: string, produto: string) {
  const page = await (await browser.newContext({ locale: "pt-BR" })).newPage();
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

const semRolagemLateral = async (page: Page, onde: string) => {
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura, `${onde}: rolagem lateral`).toBeLessThanOrEqual(page.viewportSize()!.width);
};

test("caixa no computador: lista e conta lado a lado, cobra e fecha sem gaveta", async ({ page, browser }) => {
  await clientePede(browser, MESA_CAIXA, "Ana", "Suco de laranja");
  await clientePede(browser, MESA_CAIXA, "Bruno", "Limonada suíça");
  await entrar(page);
  await page.goto("/r/demo/caixa");
  const lista = page.getByRole("region", { name: "Mesas abertas" });
  const painel = page.getByRole("complementary", { name: "Detalhes" });
  await expect(painel).toContainText("Escolha uma mesa");

  await lista.getByRole("button", { name: new RegExp(`^Mesa ${MESA_CAIXA}`) }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0); // sem gaveta por cima da tela
  const form = painel.getByRole("form", { name: "Receber pagamento" });
  await expect(form).toBeVisible();

  // lado a lado: o painel fica à direita da lista e a lista continua clicável
  const [caixaLista, caixaPainel] = await Promise.all([lista.boundingBox(), painel.boundingBox()]);
  expect(caixaPainel!.x).toBeGreaterThanOrEqual(caixaLista!.x + caixaLista!.width);
  expect(caixaPainel!.y).toBeLessThan(200);
  await expect(lista.getByRole("button", { name: new RegExp(`^Mesa ${MESA_CAIXA}`) })).toHaveAttribute("aria-current", "true");

  await painel.getByRole("button", { name: "Dinheiro" }).click();
  await painel.getByRole("button", { name: "Ana", exact: true }).click();
  await painel.getByLabel("Dinheiro recebido (para o troco)").fill("50");
  await expect(painel.getByTestId("troco")).toHaveText(/36,91/);
  await painel.getByRole("button", { name: /^Receber R\$/ }).click();
  await expect(painel.getByTestId("falta")).toHaveText(/14,19/);
  await painel.getByRole("button", { name: "Pix" }).click();
  await painel.getByRole("button", { name: /Receber R\$\s14,19/ }).click();
  await painel.getByRole("button", { name: "Fechar mesa" }).click();
  await expect(lista.getByRole("button", { name: new RegExp(`^Mesa ${MESA_CAIXA}`) })).toBeHidden();
  await expect(painel).toContainText("Escolha uma mesa");

  await page.getByRole("button", { name: "Fechamento" }).click();
  await expect(painel.getByTestId("total-dia")).not.toHaveText(/R\$\s0,00/);
  await page.getByRole("button", { name: "Impressora" }).click();
  await painel.getByRole("button", { name: "58 mm" }).click();
  await expect(painel.getByRole("button", { name: "58 mm" })).toHaveAttribute("aria-pressed", "true");
  await painel.getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(painel).toContainText("Escolha uma mesa");
});

test("garçom no computador: chamados, prontos, confirmações e mesas em colunas", async ({ page }) => {
  await entrar(page);
  await page.goto("/r/demo/garcom");
  const topo = (nome: string) => page.getByRole("heading", { name: new RegExp(`^${nome}`) }).evaluate((h) => h.getBoundingClientRect().top);
  const [a, b, c, d] = await Promise.all([topo("Chamados"), topo("Prontos para servir"), topo("Para confirmar"), topo("Mesas abertas")]);
  expect(Math.abs(a - b)).toBeLessThan(4);
  expect(Math.abs(b - c)).toBeLessThan(4);
  expect(Math.abs(c - d)).toBeLessThan(4);
});

test("telas da equipe usam a largura do computador sem rolagem lateral", async ({ page }) => {
  await entrar(page);
  for (const url of ["/equipe", "/r/demo/cozinha", "/r/demo/garcom", "/r/demo/caixa", "/r/demo/admin", "/plataforma"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await semRolagemLateral(page, url);
  }
  await page.goto("/plataforma"); // lista e "novo restaurante" lado a lado
  const lista = await page.getByRole("list").first().boundingBox();
  const novo = await page.getByRole("heading", { name: "Novo restaurante" }).boundingBox();
  expect(novo!.x).toBeGreaterThan(lista!.x + lista!.width);
  await page.goto("/r/demo/admin"); // abas com largura própria e categorias em 2 colunas
  const abas = await page.getByRole("tablist").getByRole("tab").first().boundingBox();
  expect(abas!.width).toBeLessThan(260);
  const [c1, c2] = await Promise.all(["Lanches", "Porções"].map((n) => page.getByRole("region", { name: n }).boundingBox()));
  expect(c2!.x).toBeGreaterThan(c1!.x + c1!.width - 1);
});

test("a mesma tela funciona de 320 px a 1920 px", async ({ page }) => {
  await entrar(page);
  for (const [w, h] of [[320, 640], [375, 667], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const url of ["/r/demo/cozinha", "/r/demo/garcom", "/r/demo/caixa", "/r/demo/admin", "/plataforma"]) {
      await page.goto(url);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await semRolagemLateral(page, `${url} em ${w}px`);
    }
  }
});

test("caixa e admin no computador sem problemas graves de acessibilidade", async ({ page }) => {
  await entrar(page);
  for (const url of ["/r/demo/caixa", "/r/demo/admin", "/plataforma"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    const graves = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), url).toEqual([]);
  }
});

test("cardápio do cliente no computador: cartões em colunas e barra alinhada ao conteúdo", async ({ page }) => {
  await page.goto("/r/demo/mesa/79");
  await page.getByLabel("Seu nome").fill("Carla");
  await page.getByRole("button", { name: "Ver cardápio" }).click();
  const cabecalho = page.locator("main header");
  await expect(cabecalho).toBeVisible();
  await semRolagemLateral(page, "cardápio no computador");

  const colunas = await page.getByRole("region", { name: "Lanches" }).getByRole("article")
    .evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().x))).size);
  expect(colunas, "cartões lado a lado").toBeGreaterThanOrEqual(3);

  const [topo, garcom] = await Promise.all([
    cabecalho.boundingBox(),
    page.getByRole("button", { name: /garçom/i }).boundingBox(),
  ]);
  expect(Math.abs(garcom!.x - topo!.x), "barra alinhada ao conteúdo").toBeLessThanOrEqual(1);
  expect(topo!.width).toBeGreaterThan(900);
});

test("admin no computador: conteúdo das abas alinhado à esquerda com o cabeçalho", async ({ page }) => {
  await entrar(page);
  await page.goto("/r/demo/admin");
  await page.getByRole("tab", { name: "Mesas" }).click();
  const [titulo, campo, outras] = await Promise.all([
    page.getByRole("heading", { level: 1 }).boundingBox(),
    page.getByLabel("Quantas mesas o restaurante tem?").boundingBox(),
    page.getByRole("navigation", { name: "Outras telas" }).boundingBox(),
  ]);
  expect(Math.abs(campo!.x - titulo!.x)).toBeLessThanOrEqual(20);
  expect(Math.abs(outras!.x - titulo!.x)).toBeLessThanOrEqual(2);
  await semRolagemLateral(page, "admin");
});
