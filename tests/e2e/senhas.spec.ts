import { expect, test } from "@playwright/test";

test("esqueci minha senha: pede o link pelo login", async ({ page }) => {
  await page.goto("/equipe/entrar");
  await page.getByRole("link", { name: "Esqueci minha senha" }).click();
  await expect(page.getByRole("heading", { name: "Esqueci minha senha" })).toBeVisible();
  await page.getByRole("textbox", { name: "E-mail" }).fill("equipe@demo.local"); // o login fica guardado (oculto) pelo Next
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Se esse e-mail tiver acesso" })).toBeVisible();
});

test("o link do e-mail leva a criar a senha nova e depois à escolha de área", async ({ page }) => {
  await page.goto("/auth/confirmar?code=demo"); // e-mail padrão do Supabase manda ?code=
  await expect(page).toHaveURL(/\/equipe\/senha$/);
  await page.getByLabel("Nova senha", { exact: true }).fill("cozinha2027");
  await page.getByLabel("Repita a nova senha").fill("cozinha2028");
  await page.getByRole("button", { name: "Salvar senha" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "As duas senhas não são iguais." })).toBeVisible();
  await page.getByLabel("Repita a nova senha").fill("cozinha2027");
  await page.getByRole("button", { name: "Salvar senha" }).click();
  await expect(page.getByRole("heading", { name: "Onde você quer entrar?" })).toBeVisible();
});

test("link vencido volta para pedir outro", async ({ page }) => {
  await page.goto("/auth/confirmar?token_hash=velho&type=recovery");
  await expect(page).toHaveURL(/\/equipe\/esqueci\?expirado/);
  await expect(page.getByRole("alert").filter({ hasText: "expirou" })).toBeVisible();
});
