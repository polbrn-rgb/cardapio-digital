import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

const mesaDo = (info: TestInfo, n: number) => (info.project.name === "android" ? 50 : 55) + n;

async function semProblemasGraves(page: Page, contexto: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const graves = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), contexto).toEqual([]);
}

test("tela do cliente sem problemas graves de acessibilidade", async ({ page }, info) => {
  await page.goto(`/r/demo/mesa/${mesaDo(info, 3)}`);
  await expect(page.getByRole("button", { name: "Ver cardápio" })).toBeEnabled();
  await semProblemasGraves(page, "tela do nome");
  await page.getByLabel("Seu nome").fill("Ana");
  await page.getByRole("button", { name: "Ver cardápio" }).click();
  await expect(page.getByText("Olá, Ana")).toBeVisible();
  await semProblemasGraves(page, "cardápio");
  await page.getByRole("button", { name: "Ver Smash duplo da casa" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await semProblemasGraves(page, "detalhe do produto");
});

test("telas da equipe sem problemas graves de acessibilidade", async ({ page }) => {
  await page.goto("/equipe/entrar");
  await semProblemasGraves(page, "login");
  await page.getByLabel("E-mail").fill("equipe@demo.local");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Onde você quer entrar?" })).toBeVisible();
  await semProblemasGraves(page, "escolher área");
  await page.goto("/plataforma");
  await expect(page.getByRole("heading", { name: /Restaurantes/ })).toBeVisible();
  await semProblemasGraves(page, "plataforma");
  await page.goto("/r/demo/admin");
  await expect(page.getByRole("tab", { name: "Cardápio" })).toBeVisible();
  await semProblemasGraves(page, "admin");
  for (const [rota, titulo] of [["cozinha", "Cozinha"], ["garcom", "Garçom"]]) {
    await page.goto(`/r/demo/${rota}`);
    await expect(page.getByRole("heading", { name: titulo, level: 1 })).toBeVisible();
    await semProblemasGraves(page, rota);
  }
});
