import { describe, expect, it } from "vitest";
import { faltaEscolher, gruposDeEscolha, rotuloAdicional, separarAdicionais } from "./combo";
import type { Adicional } from "./tipos";

const opcoes: Adicional[] = [
  { id: "coca", nome: "Coca-Cola", precoCentavos: 0, grupo: "Bebida" },
  { id: "bacon", nome: "Bacon", precoCentavos: 500 },
  { id: "suco", nome: "Suco", precoCentavos: 300, grupo: "Bebida" },
  { id: "fritas", nome: "Fritas", precoCentavos: 0, grupo: "Acompanhamento" },
];

describe("combo", () => {
  it("separa os grupos de escolha (na ordem em que aparecem) dos extras", () => {
    const { grupos, extras } = separarAdicionais(opcoes);
    expect(grupos.map((g) => [g.nome, g.opcoes.map((o) => o.id)])).toEqual([["Bebida", ["coca", "suco"]], ["Acompanhamento", ["fritas"]]]);
    expect(extras.map((e) => e.id)).toEqual(["bacon"]);
    expect(gruposDeEscolha([{ id: "x", nome: "X", precoCentavos: 0 }])).toEqual([]);
  });

  it("diz quais grupos ainda faltam escolher (exatamente 1 por grupo)", () => {
    expect(faltaEscolher(opcoes, [])).toEqual(["Bebida", "Acompanhamento"]);
    expect(faltaEscolher(opcoes, ["suco", "bacon"])).toEqual(["Acompanhamento"]);
    expect(faltaEscolher(opcoes, ["suco", "fritas"])).toEqual([]);
    expect(faltaEscolher(opcoes, ["suco", "coca", "fritas"])).toEqual(["Bebida"]);
  });

  it("mostra a escolha com o nome do grupo", () => {
    expect(rotuloAdicional(opcoes[0])).toBe("Bebida: Coca-Cola");
    expect(rotuloAdicional(opcoes[1])).toBe("+ Bacon");
    expect(rotuloAdicional({ nome: "Uva", sabor: true })).toBe("Sabor: Uva");
    expect(rotuloAdicional({ nome: "Uva", sabor: true }, "Flavor")).toBe("Flavor: Uva");
  });

  it("sabores não entram como extras", () => {
    expect(separarAdicionais([{ id: "u", nome: "Uva", precoCentavos: 0, sabor: true }]).extras).toEqual([]);
  });
});
