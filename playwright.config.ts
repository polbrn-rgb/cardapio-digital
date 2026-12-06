import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  // Restaurante brasileiro: o navegador dos testes fala português (o teste de idiomas troca isso).
  use: { baseURL: `http://localhost:${PORT}`, trace: "off", locale: "pt-BR" },
  // Mobile primeiro: os fluxos rodam em telas de celular; o computador tem os testes de layout próprios.
  projects: [
    { name: "android", use: { ...devices["Pixel 7"] }, testIgnore: ["**/desktop.spec.ts", "**/qrcode.spec.ts"] },
    { name: "iphone", use: { ...devices["iPhone SE"], browserName: "chromium" }, testIgnore: ["**/desktop.spec.ts", "**/qrcode.spec.ts"] },
    // Computador do balcão e da cozinha: só os testes de layout e de impressão de computador (desktop.spec.ts e qrcode.spec.ts).
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 } }, testMatch: ["**/desktop.spec.ts", "**/qrcode.spec.ts"] },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
