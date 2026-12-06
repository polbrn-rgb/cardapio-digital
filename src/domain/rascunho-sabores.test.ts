import { describe, expect, it } from "vitest";
import { rascunhoSabores, validarSabores } from "./rascunho-sabores";

const suco = {
  precoCentavos: 1000, maxSabores: 2,
  adicionais: [
    { id: "g", nome: "Gelo", precoCentavos: 100 },
    { id: "l", nome: "Laranja", precoCentavos: 0, sabor: true },
    { id: "m", nome: "Morango", precoCentavos: 250, sabor: true, esgotado: true },
  ],
};
const linha = (nome: string, preco = "", esgotado = false) => ({ nome, preco, esgotado });

describe("rascunhoSabores", () => {
  it("mostra o preço final de cada sabor e liga o preço por sabor quando algum é diferente", () => {
    expect(rascunhoSabores(suco)).toEqual({ porSabor: true, maximo: "2", lista: [
      { id: "l", nome: "Laranja", preco: "10,00", esgotado: false },
      { id: "m", nome: "Morango", preco: "12,50", esgotado: true },
    ] });
  });
  it("começa vazio, com 1 sabor e mesmo preço para todos", () => {
    expect(rascunhoSabores(undefined)).toEqual({ porSabor: false, maximo: "1", lista: [] });
    expect(rascunhoSabores({ precoCentavos: 500, adicionais: [{ id: "l", nome: "Laranja", precoCentavos: 0, sabor: true }] }).porSabor).toBe(false);
  });
});

describe("validarSabores", () => {
  it("mesmo preço para todos: usa o preço do produto e ignora linhas em branco", () => {
    expect(validarSabores({ porSabor: false, maximo: "1", lista: [linha(" Laranja ", "99"), linha(" "), linha("Uva", "", true)] }, 1000)).toEqual({
      ok: true, precoCentavos: 1000, maxSabores: 1,
      sabores: [{ nome: "Laranja", precoCentavos: 0, sabor: true }, { nome: "Uva", precoCentavos: 0, sabor: true, esgotado: true }],
    });
  });
  it("preço por sabor: o menor vira o preço do produto e os outros guardam a diferença", () => {
    expect(validarSabores({ porSabor: true, maximo: "2", lista: [{ id: "m", ...linha("Morango", "12,50") }, linha("Laranja", "10")] }, null)).toEqual({
      ok: true, precoCentavos: 1000, maxSabores: 2,
      sabores: [{ id: "m", nome: "Morango", precoCentavos: 250, sabor: true }, { nome: "Laranja", precoCentavos: 0, sabor: true }],
    });
  });
  it("aponta o que está errado", () => {
    expect(validarSabores({ porSabor: true, maximo: "1", lista: [linha("Uva", "x")] }, 1000)).toEqual({ ok: false, erro: "Preço inválido no sabor Uva." });
    expect(validarSabores({ porSabor: false, maximo: "3", lista: [linha("Uva"), linha("Kiwi")] }, 1000)).toEqual({ ok: false, erro: "O cliente pode escolher de 1 a 2 sabores." });
    expect(validarSabores({ porSabor: false, maximo: "0", lista: [linha("Uva")] }, 1000)).toEqual({ ok: false, erro: "O cliente pode escolher de 1 a 1 sabores." });
    expect(validarSabores({ porSabor: false, maximo: "1", lista: [linha("Uva")] }, null)).toEqual({ ok: false, erro: "Preço inválido. Ex.: 34,90" });
  });
  it("sem sabores, não mexe no produto", () => {
    expect(validarSabores({ porSabor: true, maximo: "9", lista: [] }, 1000)).toEqual({ ok: true, precoCentavos: 1000, maxSabores: 1, sabores: [] });
  });
});
