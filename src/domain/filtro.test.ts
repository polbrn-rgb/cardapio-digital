import { describe, expect, it } from "vitest";
import { filtrarProdutos } from "./filtro";
import type { Produto } from "./tipos";

const p = (id: string, categoriaId: string, nome: string, ativo = true): Produto => ({
  id, categoriaId, nome, precoCentavos: 1000, ativo,
});
const produtos = [
  p("1", "lanches", "Smash duplo"),
  p("2", "lanches", "Frango crocante"),
  p("3", "bebidas", "Suco de maçã"),
  p("4", "bebidas", "Refrigerante", false),
];

describe("filtrarProdutos", () => {
  it("filtra pela categoria", () => {
    expect(filtrarProdutos(produtos, { categoriaId: "lanches" }).map((x) => x.id)).toEqual(["1", "2"]);
  });

  it("esconde produtos inativos (esgotados)", () => {
    expect(filtrarProdutos(produtos, { categoriaId: "bebidas" }).map((x) => x.id)).toEqual(["3"]);
  });

  it("a busca ignora a categoria, maiúsculas e acentos", () => {
    expect(filtrarProdutos(produtos, { categoriaId: "lanches", busca: "MACA" }).map((x) => x.id)).toEqual(["3"]);
  });

  it("busca só com espaços é ignorada", () => {
    expect(filtrarProdutos(produtos, { categoriaId: "lanches", busca: "  " })).toHaveLength(2);
  });
});
