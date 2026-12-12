import { expect, test, type Page, type TestInfo } from "@playwright/test";

/** Mesas 41-50 são dos testes do admin. Nomes únicos por aparelho, pois o estado é compartilhado. */
const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 40 : 45) + n;
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

async function entrarNoAdmin(page: Page) {
  await page.goto("/equipe/entrar");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByRole("link", { name: /Administrador/ }).click(); // depois do login, escolhe a área
  await expect(page).toHaveURL(/\/r\/demo\/admin$/);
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
  await expect(cliente.getByRole("button", { name: "Lanches" })).toBeVisible();
  await expect(cliente.getByRole("heading", { name: produto })).toHaveCount(0);
  await expect(cliente.getByRole("button", { name: categoria })).toHaveCount(0); // categoria sem produto ativo some das abas
});

test("QR Codes: um por mesa, apontando para a mesa certa", async ({ page }) => {
  await entrarNoAdmin(page);
  await page.getByRole("tab", { name: "Mesas" }).click();
  const total = Number(await page.getByLabel("Quantas mesas o restaurante tem?").inputValue());
  await page.goto("/r/demo/admin/qrcodes");
  await expect(page.getByRole("heading", { name: `QR Codes · ${total} mesas` })).toBeVisible();
  await expect(page.locator("li svg")).toHaveCount(total);
  await expect(page.getByLabel("QR da mesa 7", { exact: true })).toContainText("Mesa 7");
});

test("equipe: dá acesso com senha provisória e remove", async ({ page }, info) => {
  const email = `garcom-${info.project.name}@exemplo.com`;
  await entrarNoAdmin(page);
  await page.getByRole("tab", { name: "Equipe" }).click();
  const aba = page.getByRole("tabpanel", { name: "Equipe" }); // a tela de login fica guardada (oculta) pelo Next
  await aba.getByLabel("E-mail").fill(email);
  await aba.getByRole("group", { name: "Áreas de novo acesso" }).getByText("Cozinha").click(); // garçom já vem marcado
  await page.getByRole("button", { name: "Dar acesso" }).click();
  await expect(page.getByText(`Conta criada para ${email}`)).toBeVisible();
  const linha = page.getByRole("listitem").filter({ hasText: email });
  const areas = linha.getByRole("group", { name: `Áreas de ${email}` });
  await expect(areas.getByRole("checkbox", { name: "Cozinha" })).toBeChecked();
  await expect(areas.getByRole("checkbox", { name: "Garçom" })).toBeChecked();
  await areas.getByText("Cozinha").click();
  await expect(areas.getByRole("checkbox", { name: "Cozinha" })).not.toBeChecked();
  await expect(page.getByText("Acesso atualizado.")).toBeVisible();
  await linha.getByRole("button", { name: "Nova senha" }).click();
  await linha.getByRole("button", { name: "Gerar senha" }).click();
  await expect(page.getByText(`Senha nova para ${email}`)).toBeVisible();
  await linha.getByRole("button", { name: "Remover" }).click();
  await linha.getByRole("button", { name: "Confirmar" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: email })).toHaveCount(0);
});

test("o painel do admin cabe no celular", async ({ page }) => {
  await entrarNoAdmin(page);
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(page.viewportSize()!.width);
  // celular dobrável fechado (280 px): as abas rolam dentro da barra, a página não vaza para o lado
  await page.setViewportSize({ width: 280, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(280);
  await page.getByRole("tab", { name: "Equipe" }).click();
  await expect(page.getByRole("tabpanel", { name: "Equipe" })).toBeVisible();
});

// Só apresenta, sem salvar: trocar o layout do demo atrapalharia os outros testes, que rodam em paralelo.
test("modo apresentação mostra o cardápio real em cada layout", async ({ page }) => {
  await entrarNoAdmin(page);
  await page.getByRole("tab", { name: "Marca" }).click();
  await expect(page.getByRole("listitem", { name: "Layout Fresco" })).toContainText("Em uso");
  await page.getByRole("button", { name: "Apresentar layouts em tela cheia" }).click();
  const tela = page.getByRole("dialog");
  await expect(tela).toHaveAccessibleName("Apresentação do layout Fresco");
  await expect(tela.getByRole("heading", { name: "Smash duplo da casa" })).toBeVisible();
  await tela.getByRole("button", { name: "Próximo layout" }).click();
  await expect(tela).toHaveAccessibleName("Apresentação do layout Bistrô");
  await expect(tela.getByText("Olá, Ana.")).toBeVisible();
  await expect(tela.getByText(/Dois smash de 90 g/)).toBeVisible(); // a lista do Bistrô mostra a descrição
  await tela.getByRole("button", { name: "Próximo layout" }).click();
  await expect(tela.getByRole("heading", { level: 1 })).toContainText("Carta da");
  await expect(tela.getByRole("button", { name: "Usar o layout Noite" })).toBeEnabled();
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(page.viewportSize()!.width);
  await tela.getByRole("button", { name: "Fechar apresentação" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("sabores salvos continuam sendo sabores (não viram adicionais)", async ({ page, browser }, info) => {
  const produto = `Suco teste ${info.project.name}`;
  await entrarNoAdmin(page);
  await page.getByRole("button", { name: "+ Produto em Bebidas" }).click();
  await page.getByLabel("Nome", { exact: true }).fill(produto);
  await page.getByLabel("Preço (R$)").fill("9,90");
  await page.getByRole("button", { name: "+ Sabor" }).click();
  await page.getByLabel("Sabor 1", { exact: true }).fill("Laranja");
  await page.getByRole("button", { name: "+ Sabor" }).click();
  await page.getByLabel("Sabor 2", { exact: true }).fill("Uva");
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await expect(page.getByRole("button", { name: `Editar ${produto}` })).toBeVisible();

  await page.getByRole("button", { name: `Editar ${produto}` }).click();
  await expect(page.getByLabel("Sabor 1", { exact: true })).toHaveValue("Laranja");
  await expect(page.getByLabel("Sabor 2", { exact: true })).toHaveValue("Uva");
  await expect(page.getByLabel(/Nome do adicional/)).toHaveCount(0);

  const cliente = await (await browser.newContext()).newPage();
  await cliente.goto(`/r/demo/mesa/${mesaDo(info, 2)}`);
  await cliente.getByLabel("Seu nome").fill("Ana");
  await cliente.getByRole("button", { name: "Ver cardápio" }).click();
  await cliente.getByRole("button", { name: "Bebidas" }).click();
  await cliente.getByRole("button", { name: `Ver ${produto}` }).click();
  await expect(cliente.getByRole("dialog", { name: produto })).toContainText("Sabor");
});

test("status: admin posta foto com legenda; cliente toca na logo e vê", async ({ page, browser }, info) => {
  const legenda = `Música ao vivo ${info.project.name}`;
  await entrarNoAdmin(page);
  await page.getByRole("tab", { name: "Status" }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "status.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByText("Trocar foto")).toBeVisible();
  await page.getByLabel("Legenda (opcional)").fill(legenda);
  await page.getByRole("button", { name: "Postar no status" }).click();
  const noAr = page.getByRole("list", { name: "Fotos no ar" }).getByRole("listitem").filter({ hasText: legenda });
  await expect(noAr).toContainText(/sai em 2[34] h/);

  const cliente = await (await browser.newContext()).newPage();
  await cliente.goto(`/r/demo/mesa/${mesaDo(info, 3)}`);
  await cliente.getByLabel("Seu nome").fill("Lia");
  await cliente.getByRole("button", { name: "Ver cardápio" }).click();
  await cliente.getByRole("button", { name: "Ver o status de Seu Restaurante" }).click();
  const visor = cliente.getByRole("dialog", { name: "Status de Seu Restaurante" });
  await expect(visor.getByText(legenda)).toBeVisible({ timeout: 10_000 }); // pode haver a foto do outro aparelho antes
  await visor.getByRole("button", { name: "Fechar" }).click();
  await expect(visor).toBeHidden();

  await noAr.getByRole("button", { name: "Remover" }).click();
  await noAr.getByRole("button", { name: "Toque de novo para remover" }).click();
  await expect(noAr).toBeHidden();
});
