import { describe, expect, it } from "vitest";
import { categoriaVisivel, filtrarProdutos, secoesDoCardapio } from "./filtro";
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

describe("secoesDoCardapio", () => {
  const categorias = [{ id: "lanches", nome: "Lanches" }, { id: "bebidas", nome: "Bebidas" }, { id: "sobremesas", nome: "Sobremesas" }];

  it("agrupa os produtos ativos por categoria, na ordem das categorias", () => {
    const s = secoesDoCardapio(categorias, produtos);
    expect(s.map((x) => [x.categoria.id, x.produtos.map((y) => y.id)])).toEqual([["lanches", ["1", "2"]], ["bebidas", ["3"]]]);
  });

  it("omite categorias sem produtos ativos", () => {
    expect(secoesDoCardapio(categorias, produtos).some((x) => x.categoria.id === "sobremesas")).toBe(false);
  });
});

describe("categoriaVisivel", () => {
  const topos = [{ id: "a", topo: -400 }, { id: "b", topo: -20 }, { id: "c", topo: 300 }];

  it("é a última seção cujo topo já passou da linha de leitura", () => {
    expect(categoriaVisivel(topos, 0)).toBe("b");
    expect(categoriaVisivel(topos, 300)).toBe("c");
  });

  it("antes de qualquer seção chegar na linha, é a primeira", () => {
    expect(categoriaVisivel([{ id: "a", topo: 200 }, { id: "b", topo: 800 }], 0)).toBe("a");
  });

  it("sem seções, vazio", () => {
    expect(categoriaVisivel([], 0)).toBe("");
  });
});
