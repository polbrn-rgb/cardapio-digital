import { describe, expect, it } from "vitest";
import { manifestoDaTela } from "./manifesto";

describe("manifestoDaTela", () => {
  it("o app instalado pela equipe abre direto na tela dela", () => {
    const m = manifestoDaTela("demo", "garcom");
    expect(m).toMatchObject({ name: "Garçom · Cardápio Digital", short_name: "Garçom", start_url: "/r/demo/garcom", scope: "/r/demo/", id: "/r/demo/garcom" });
    expect(manifestoDaTela("demo", "cozinha").start_url).toBe("/r/demo/cozinha");
    expect(manifestoDaTela("demo", "admin").short_name).toBe("Admin");
  });

  it("o cliente instala na mesa dele", () => {
    expect(manifestoDaTela("demo", "mesa-12")).toMatchObject({ short_name: "Cardápio", start_url: "/r/demo/mesa/12", id: "/r/demo/mesa" });
  });

  it("tela desconhecida volta para o cardápio inicial", () => {
    expect(manifestoDaTela("demo", "../x").start_url).toBe("/");
    expect(manifestoDaTela("demo", "mesa-0").start_url).toBe("/");
  });

  it("tem ícones comuns e adaptáveis (maskable)", () => {
    expect(manifestoDaTela("demo", "garcom").icons.map((i) => i.purpose)).toEqual(["any", "any", "maskable"]);
  });
});
