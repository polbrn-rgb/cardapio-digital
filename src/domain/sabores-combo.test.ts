import { describe, expect, it } from "vitest";
import { adicionaisDoItem, faltaSaborCombo, produtoDaOpcao, produtoLigado, produtosLigados } from "./sabores-combo";
import type { Produto } from "./tipos";

const suco: Produto = {
  id: "suco", categoriaId: "b", nome: "Suco Natural", precoCentavos: 1000, ativo: true, adicionais: [
    { id: "laranja", nome: "Laranja", precoCentavos: 0, sabor: true },
    { id: "morango", nome: "Morango", precoCentavos: 200, sabor: true },
    { id: "uva", nome: "Uva", precoCentavos: 0, sabor: true, esgotado: true },
  ],
};
const sorvete: Produto = {
  id: "sorvete", categoriaId: "d", nome: "Sorvete", precoCentavos: 900, ativo: true, maxSabores: 2, adicionais: [
    { id: "creme", nome: "Creme", precoCentavos: 0, sabor: true },
    { id: "choco", nome: "Chocolate", precoCentavos: 100, sabor: true },
  ],
};
const semSabor: Produto = { id: "agua", categoriaId: "b", nome: "Água", precoCentavos: 500, ativo: true };
const combo: Produto = {
  id: "combo", categoriaId: "c", nome: "Combo", precoCentavos: 3000, ativo: true, adicionais: [
    { id: "o-suco", nome: "Jarra de suco natural", precoCentavos: 0, grupo: "Bebida" },
    { id: "o-agua", nome: "Água", precoCentavos: 0, grupo: "Bebida" },
    { id: "o-sorvete", nome: "Sorvete", precoCentavos: 300, grupo: "Sobremesa" },
    { id: "o-pudim", nome: "Pudim", precoCentavos: 0, grupo: "Sobremesa" },
    { id: "bacon", nome: "Bacon", precoCentavos: 500 },
  ],
};
const produtos = [suco, sorvete, semSabor, combo];

describe("sabores do combo", () => {
  it("acha o produto com sabores citado no nome da opção, sem ligar a maiúsculas", () => {
    expect(produtoDaOpcao({ nome: "Jarra de SUCO natural" }, produtos)?.id).toBe("suco");
    expect(produtoDaOpcao({ nome: "Água" }, produtos)).toBeUndefined();
    expect(produtoDaOpcao({ nome: "Pudim" }, produtos)).toBeUndefined();
  });

  it("com dois nomes citados, vale o mais longo", () => {
    const sucoUva: Produto = { ...suco, id: "su", nome: "Suco natural de uva" };
    expect(produtoDaOpcao({ nome: "Suco natural de uva grande" }, [suco, sucoUva])?.id).toBe("su");
  });

  it("liga só as opções escolhidas, nunca o próprio combo", () => {
    expect(produtosLigados(combo, ["o-suco", "o-pudim"], produtos).map((p) => p.id)).toEqual(["suco"]);
    expect(produtosLigados(combo, ["o-suco", "o-sorvete"], produtos).map((p) => p.id)).toEqual(["suco", "sorvete"]);
    expect(produtosLigados({ ...suco, adicionais: [{ id: "x", nome: "Suco Natural", precoCentavos: 0, grupo: "G" }] }, ["x"], produtos)).toEqual([]);
  });

  it("acha o produto ligado a uma opção do combo (extra sem grupo não liga)", () => {
    expect(produtoLigado(combo, "o-sorvete", produtos)?.id).toBe("sorvete");
    expect(produtoLigado(combo, "o-pudim", produtos)).toBeUndefined();
    expect(produtoLigado({ ...combo, adicionais: [{ id: "s", nome: "Sorvete", precoCentavos: 0 }] }, "s", produtos)).toBeUndefined();
  });

  it("diz de qual produto ainda falta o sabor (de 1 até o máximo, nunca esgotado)", () => {
    expect(faltaSaborCombo(combo, ["o-suco"], produtos)).toEqual(["Suco Natural"]);
    expect(faltaSaborCombo(combo, ["o-suco", "uva"], produtos)).toEqual(["Suco Natural"]);
    expect(faltaSaborCombo(combo, ["o-suco", "laranja", "morango"], produtos)).toEqual(["Suco Natural"]);
    expect(faltaSaborCombo(combo, ["o-suco", "laranja", "o-sorvete", "creme", "choco"], produtos)).toEqual([]);
    expect(faltaSaborCombo(combo, ["o-agua"], produtos)).toEqual([]);
  });

  it("monta os adicionais do item: os do combo e os sabores das opções escolhidas", () => {
    expect(adicionaisDoItem(combo, ["o-suco", "morango", "bacon", "creme"], produtos).map((a) => a.id)).toEqual(["o-suco", "bacon", "morango"]);
  });

  it("sabor ligado cobra o extra; com vários do mesmo produto, só o mais caro", () => {
    const ad = adicionaisDoItem(combo, ["o-sorvete", "creme", "choco"], produtos);
    expect(ad.map((a) => [a.id, a.precoCentavos])).toEqual([["o-sorvete", 300], ["creme", 0], ["choco", 100]]);
  });
});
