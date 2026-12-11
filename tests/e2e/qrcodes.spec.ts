import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

async function abrirQrCodes(page: Page) {
  await page.goto("/equipe/entrar");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/equipe$/);
  await page.goto("/r/demo/admin/qrcodes");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

const semRolagemLateral = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test("QR: tamanho pequeno é o padrão e cabe na tela do celular", async ({ page }) => {
  await abrirQrCodes(page);
  await expect(page.getByRole("button", { name: "Pequeno" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("listitem", { name: "QR da mesa 1", exact: true })).toBeVisible();
  expect(await semRolagemLateral(page)).toBe(true);
});

test("QR: folha A6 tem proporção 10x15, texto personalizado e PNG a 300 dpi", async ({ page }) => {
  await abrirQrCodes(page);
  await page.getByRole("button", { name: /Folha A6/ }).click();
  await page.getByLabel("Texto de baixo").fill("Peça pelo celular");
  const cartao = page.getByRole("listitem", { name: "QR da mesa 3", exact: true });
  await expect(cartao).toContainText("Peça pelo celular");
  const caixa = await cartao.getByRole("img", { name: "Código QR da mesa 3", exact: true }).locator("xpath=../../..").boundingBox();
  expect(caixa!.height / caixa!.width).toBeCloseTo(1.5, 1);
  expect(await semRolagemLateral(page)).toBe(true);

  // Impressão: margem de segurança na página, senão a impressora corta o topo do cartão.
  const regrasPagina = await page.evaluate(() => [...document.querySelectorAll("style")].map((e) => e.textContent).join(" "));
  expect(regrasPagina).toContain("@page { size: 100mm 150mm; margin: 8mm }");
  await page.emulateMedia({ media: "print" });
  const impresso = await cartao.getByRole("img", { name: "Código QR da mesa 3", exact: true }).locator("xpath=../../..").boundingBox();
  expect(impresso!.width).toBeLessThan(100 * 96 / 25.4); // menor que o papel A6 (100 mm)
  expect(impresso!.height / impresso!.width).toBeCloseTo(1.5, 1);
  await page.emulateMedia({ media: "screen" });

  const baixando = page.waitForEvent("download");
  await cartao.getByRole("button", { name: /Baixar PNG/ }).click();
  const arquivo = await baixando;
  expect(arquivo.suggestedFilename()).toBe("qr-mesa-3-a6.png");
  const png = readFileSync((await arquivo.path())!);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1181, 1772]);

  await page.reload(); // a escolha fica salva neste navegador
  await expect(page.getByRole("button", { name: /Folha A6/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Texto de baixo")).toHaveValue("Peça pelo celular");
});

test("QR: cor sem contraste avisa e não troca o QR; logo só liga se existir", async ({ page }) => {
  await abrirQrCodes(page);
  const cor = page.getByLabel("Cor do QR");
  await cor.fill("#eeeeee");
  await expect(page.getByText("Contraste baixo")).toBeVisible();
  await expect(page.getByRole("listitem", { name: "QR da mesa 1", exact: true }).getByRole("img")).toHaveAttribute("aria-label", "Código QR da mesa 1");
  await cor.fill("#1a3c6e");
  await expect(page.getByText("Contraste baixo")).toHaveCount(0);
  await expect(page.getByRole("listitem", { name: "QR da mesa 1", exact: true }).locator("path")).toHaveAttribute("fill", "#1a3c6e");
  await expect(page.getByLabel(/Logo no centro/)).toBeDisabled();
});
