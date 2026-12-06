import { describe, expect, it } from "vitest";
import { rascunhoDe, validarRascunho } from "./rascunho-produto";

const produto = {
  id: "p1", categoriaId: "c1", nome: "Burger", descricao: "Pão e carne", precoCentavos: 3490, ativo: true,
  adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 500 }],
};

describe("rascunhoDe", () => {
  it("prepara um produto existente para edição", () => {
    expect(rascunhoDe(produto, "c9")).toEqual({
      id: "p1", categoriaId: "c1", nome: "Burger", descricao: "Pão e carne", preco: "34,90", fotoUrl: undefined, ativo: true,
      adicionais: [{ id: "a1", nome: "Bacon", preco: "5,00" }], sabores: { porSabor: false, maximo: "1", lista: [] },
    });
  });
  it("começa um produto novo na categoria escolhida", () => {
    expect(rascunhoDe(undefined, "c9")).toEqual({ categoriaId: "c9", nome: "", descricao: "", preco: "", ativo: true, adicionais: [],
      sabores: { porSabor: false, maximo: "1", lista: [] } });
  });
});

describe("validarRascunho", () => {
  it("converte para o formato de salvar, sem espaços e ignorando adicionais em branco", () => {
    const r = validarRascunho({ ...rascunhoDe(produto, "c1"), nome: " Burger ", descricao: " ", adicionais: [{ id: "a1", nome: "Bacon", preco: "6" }, { nome: " ", preco: "" }] });
    expect(r).toEqual({ ok: true, produto: {
      id: "p1", categoriaId: "c1", nome: "Burger", descricao: undefined, precoCentavos: 3490, fotoUrl: undefined, ativo: true,
      adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 600 }], maxSabores: 1,
    } });
  });
  it("aponta o que está errado", () => {
    const base = rascunhoDe(produto, "c1");
    expect(validarRascunho({ ...base, nome: " " })).toEqual({ ok: false, erro: "Dê um nome ao produto." });
    expect(validarRascunho({ ...base, preco: "abc" })).toEqual({ ok: false, erro: "Preço inválido. Ex.: 34,90" });
    expect(validarRascunho({ ...base, adicionais: [{ nome: "Ovo", preco: "x" }] })).toEqual({ ok: false, erro: "Preço inválido no adicional Ovo." });
  });

  it("leva o grupo do combo e ignora grupo em branco", () => {
    const r = validarRascunho({ ...rascunhoDe(undefined, "c1"), nome: "Combo", preco: "40",
      adicionais: [{ nome: "Suco", preco: "", grupo: " Bebida " }, { nome: "Bacon", preco: "5", grupo: " " }] });
    expect(r.ok && r.produto.adicionais).toEqual([{ nome: "Suco", precoCentavos: 0, grupo: "Bebida" }, { nome: "Bacon", precoCentavos: 500 }]);
    expect(rascunhoDe({ id: "p", categoriaId: "c", nome: "C", precoCentavos: 1, ativo: true,
      adicionais: [{ id: "a", nome: "Suco", precoCentavos: 0, grupo: "Bebida" }] }, "c").adicionais).toEqual([{ id: "a", nome: "Suco", preco: "0,00", grupo: "Bebida" }]);
  });

  it("junta os sabores aos adicionais e, com preço por sabor, o produto custa o menor", () => {
    const r = validarRascunho({ ...rascunhoDe(undefined, "c1"), nome: "Suco", preco: "",
      sabores: { porSabor: true, maximo: "1", lista: [{ nome: "Uva", preco: "9", esgotado: false }, { nome: "Kiwi", preco: "11", esgotado: false }] } });
    expect(r.ok && [r.produto.precoCentavos, r.produto.adicionais.map((a) => [a.nome, a.precoCentavos])]).toEqual([900, [["Uva", 0], ["Kiwi", 200]]]);
    expect(rascunhoDe({ ...produto, adicionais: [...produto.adicionais, { id: "s", nome: "Uva", precoCentavos: 0, sabor: true }] }, "c").adicionais)
      .toEqual([{ id: "a1", nome: "Bacon", preco: "5,00" }]);
  });
});
