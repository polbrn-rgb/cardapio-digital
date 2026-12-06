import { describe, expect, it } from "vitest";
import { areasLiberadas, destinosDaEquipe, podeEntrar } from "./acesso";

describe("areasLiberadas", () => {
  it("o administrador entra em todas as áreas", () => {
    expect(areasLiberadas({ papel: "admin", areas: [] })).toEqual(["admin", "cozinha", "garcom", "caixa"]);
  });

  it("o resto da equipe entra só nas áreas que o admin marcou, na ordem fixa", () => {
    expect(areasLiberadas({ papel: "equipe", areas: ["caixa", "garcom", "cozinha"] })).toEqual(["cozinha", "garcom", "caixa"]);
    expect(areasLiberadas({ papel: "equipe", areas: ["garcom"] })).toEqual(["garcom"]);
    expect(areasLiberadas({ papel: "equipe", areas: [] })).toEqual([]);
  });
});

describe("podeEntrar", () => {
  it("checa a área pedida", () => {
    expect(podeEntrar({ papel: "equipe", areas: ["cozinha"] }, "cozinha")).toBe(true);
    expect(podeEntrar({ papel: "equipe", areas: ["cozinha"] }, "garcom")).toBe(false);
    expect(podeEntrar({ papel: "equipe", areas: ["cozinha", "garcom"] }, "admin")).toBe(false);
  });
});

describe("destinosDaEquipe", () => {
  it("lista um endereço por restaurante e área liberada", () => {
    const destinos = destinosDaEquipe([
      { slug: "bar", nome: "Bar", papel: "equipe", areas: ["garcom"] },
      { slug: "demo", nome: "Demo", papel: "admin", areas: [] },
    ]);
    expect(destinos.map((d) => d.url)).toEqual(["/r/bar/garcom", "/r/demo/admin", "/r/demo/cozinha", "/r/demo/garcom", "/r/demo/caixa"]);
    expect(destinos[0]).toEqual({ slug: "bar", nome: "Bar", area: "garcom", url: "/r/bar/garcom" });
  });
});
