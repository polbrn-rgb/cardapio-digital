import { expect, test, type Page } from "@playwright/test";

/** Roda só no projeto "desktop" (imprimir e conferir o PDF é coisa de computador). */
test.use({ deviceScaleFactor: 2 });

const MM_EM_PX = 96 / 25.4;

async function entrarNoAdmin(page: Page) {
  await page.goto("/equipe/entrar");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByRole("link", { name: /Administrador/ }).click();
  await expect(page).toHaveURL(/\/r\/demo\/admin$/);
}

/** Uma logo de verdade (círculo vermelho com um "Z"), desenhada no navegador. */
async function logoPng(page: Page): Promise<Buffer> {
  const base64 = await page.evaluate(() => {
    const c = Object.assign(document.createElement("canvas"), { width: 300, height: 300 });
    const g = c.getContext("2d")!;
    g.fillStyle = "#C2410C"; g.beginPath(); g.arc(150, 150, 140, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.font = "bold 190px sans-serif"; g.textAlign = "center"; g.fillText("Z", 150, 215);
    return c.toDataURL("image/png").split(",")[1];
  });
  return Buffer.from(base64, "base64");
}

async function definirLogo(page: Page, png: Buffer | null) {
  await page.goto("/r/demo/admin");
  await page.getByRole("tab", { name: "Marca" }).click();
  if (png) {
    await page.locator('input[type="file"]').setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: png });
    await expect(page.getByText("Trocar logo")).toBeVisible();
  } else if (await page.getByRole("button", { name: "Remover" }).isVisible()) {
    await page.getByRole("button", { name: "Remover" }).click();
  }
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(page.getByRole("status")).toBeVisible();
}

test("cada QR Code sai num cartão A6 (105 × 148 mm), um por folha, na tela e no PDF", async ({ page }) => {
  await entrarNoAdmin(page);
  await definirLogo(page, null);
  await page.goto("/r/demo/admin/qrcodes");
  const cartoes = page.getByRole("listitem", { name: /^QR da mesa/ });
  await expect(cartoes.first()).toBeVisible();
  const total = await cartoes.count();
  expect(total).toBeGreaterThan(1);

  const caixa = (await cartoes.first().boundingBox())!;
  expect(caixa.width).toBeCloseTo(105 * MM_EM_PX, 0);
  expect(caixa.height).toBeCloseTo(148 * MM_EM_PX, 0);
  await expect(cartoes.first().locator("img")).toHaveCount(0); // sem logo cadastrada

  await page.emulateMedia({ media: "print" });
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString("latin1");
  const [, largura, altura] = pdf.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/)!;
  expect(Number(largura)).toBeCloseTo(105 / 25.4 * 72, 0); // A6 em pontos (1/72")
  expect(Number(altura)).toBeCloseTo(148 / 25.4 * 72, 0);
  expect(pdf.match(/\/Type\s*\/Page(?![s\w])/g)).toHaveLength(total); // um cartão por página, sem folha em branco
});

test("com a logo cadastrada ela vai no centro do QR; dá para escolher 'Sem a logo'", async ({ page }) => {
  await entrarNoAdmin(page);
  await definirLogo(page, await logoPng(page));
  try {
    await page.goto("/r/demo/admin/qrcodes");
    const cartao = page.getByRole("listitem", { name: "QR da mesa 7", exact: true });
    const logo = cartao.locator("img");
    await expect(logo).toBeVisible();
    await expect.poll(() => logo.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);

    const [qr, centro] = await Promise.all([cartao.locator("svg").boundingBox(), logo.boundingBox()]);
    expect(centro!.x + centro!.width / 2).toBeCloseTo(qr!.x + qr!.width / 2, 0); // centrada
    expect(centro!.y + centro!.height / 2).toBeCloseTo(qr!.y + qr!.height / 2, 0);
    expect(centro!.width / qr!.width).toBeLessThan(0.25); // não tampa mais do que o QR consegue recuperar

    await page.getByRole("link", { name: "Sem a logo" }).click();
    await expect(page).toHaveURL(/logo=nao/);
    await expect(page.locator("li img")).toHaveCount(0);
    await page.getByRole("link", { name: "Com a logo" }).click();
    await expect(page.locator("li img").first()).toBeVisible();
  } finally {
    await definirLogo(page, null); // deixa o restaurante de demonstração como estava
  }
});
