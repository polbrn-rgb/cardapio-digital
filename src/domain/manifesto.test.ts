import { describe, expect, it } from "vitest";
import { manifestoDaEquipe, manifestoDaMesa } from "./manifesto";

describe("manifesto do app instalado", () => {
  it("o app da equipe se chama Zero Espera e abre no login / escolha de área", () => {
    expect(manifestoDaEquipe()).toMatchObject({ name: "Zero Espera", short_name: "Zero Espera", start_url: "/equipe", id: "/equipe", scope: "/" });
  });

  it("o cliente instala na mesa dele", () => {
    expect(manifestoDaMesa("demo", "mesa-12")).toMatchObject({ short_name: "Cardápio", start_url: "/r/demo/mesa/12", id: "/r/demo/mesa", scope: "/r/demo/" });
  });

  it("mesa inválida vira o app da equipe", () => {
    expect(manifestoDaMesa("demo", "../x").start_url).toBe("/equipe");
    expect(manifestoDaMesa("demo", "mesa-0").start_url).toBe("/equipe");
    expect(manifestoDaMesa("demo", "garcom").start_url).toBe("/equipe");
  });

  it("tem ícones comuns e adaptáveis (maskable)", () => {
    expect(manifestoDaEquipe().icons.map((i) => i.purpose)).toEqual(["any", "any", "maskable"]);
    // Nome novo a cada troca de ícone: o celular não reaproveita a imagem antiga do cache.
    expect(manifestoDaEquipe().icons.every((i) => i.src.startsWith("/zero-espera-"))).toBe(true);
  });

  it("app da equipe abre em fundo branco, com a logo no círculo marrom da marca", () => {
    const m = manifestoDaEquipe();
    expect(m.background_color).toBe("#FFFFFF");
    expect(m.theme_color).toBe("#EAE2D6");
    expect(m.icons.filter((i) => i.purpose === "any").every((i) => i.src.startsWith("/zero-espera-circulo-"))).toBe(true);
  });

  it("app do cliente continua como está", () => {
    const m = manifestoDaMesa("demo", "mesa-1");
    expect(m.background_color).toBe("#FFFFFF");
    expect(m.icons.map((i) => i.src)).toEqual(["/zero-espera-192.png", "/zero-espera-512.png", "/zero-espera-512.png"]);
  });
});
