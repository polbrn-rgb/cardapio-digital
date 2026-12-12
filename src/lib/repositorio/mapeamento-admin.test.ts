import { describe, expect, it } from "vitest";
import { mapearDadosAdmin, produtoParaBanco } from "./mapeamento-admin";

describe("mapearDadosAdmin", () => {
  it("converte a resposta de admin_dados", () => {
    const r = {
      restaurante: { id: "r1", slug: "demo", nome: "Casa", tema: "noite", cor_destaque: null, logo_url: "https://x/logo.webp", config: { taxa_servico: 10, observacoes: false, idiomas: ["es"] } },
      categorias: [{ id: "c1", nome: "Lanches" }],
      produtos: [{ id: "p1", category_id: "c1", nome: "Burger", descricao: null, preco_centavos: 3000, foto_url: null, ativo: false,
        adicionais: [{ id: "a1", nome: "Bacon", preco_centavos: 500 }] }],
      mesas: 12,
      equipe: [{ user_id: "u1", email: "a@b.com", papel: "admin" as const, areas: [] }],
    };
    expect(mapearDadosAdmin(r)).toEqual({
      restauranteId: "r1", slug: "demo",
      marca: { nome: "Casa", tema: "noite", corDestaque: undefined, logoUrl: "https://x/logo.webp", config: { taxaServico: 10, observacoes: false, idiomas: ["pt", "es"] } },
      categorias: [{ id: "c1", nome: "Lanches" }],
      produtos: [{ id: "p1", categoriaId: "c1", nome: "Burger", descricao: undefined, precoCentavos: 3000, fotoUrl: undefined, ativo: false,
        adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 500 }] }],
      mesas: 12,
      equipe: [{ userId: "u1", email: "a@b.com", papel: "admin", areas: [] }],
      status: [],
    });
  });

  it("usa padrões quando o config está incompleto", () => {
    const r = { restaurante: { id: "r", slug: "s", nome: "n", tema: "x", cor_destaque: "#112233", logo_url: null, config: {} }, categorias: [], produtos: [], mesas: 0, equipe: [] };
    expect(mapearDadosAdmin(r).marca).toEqual({ nome: "n", tema: "fresco", corDestaque: "#112233", logoUrl: undefined, config: { taxaServico: 0, observacoes: true, idiomas: ["pt"] } });
  });
});

describe("produtoParaBanco", () => {
  it("usa os nomes que salvar_produto espera", () => {
    expect(produtoParaBanco({ categoriaId: "c1", nome: "X", precoCentavos: 100, ativo: true, adicionais: [{ id: "a1", nome: "Ovo", precoCentavos: 0 }] }))
      .toEqual({ id: null, categoria_id: "c1", nome: "X", descricao: null, preco_centavos: 100, foto_url: null, ativo: true,
        adicionais: [{ id: "a1", nome: "Ovo", preco_centavos: 0, grupo: null, sabor: false, esgotado: false }], max_sabores: 1 });
    expect(produtoParaBanco({ categoriaId: "c1", nome: "X", precoCentavos: 100, ativo: true, maxSabores: 2,
      adicionais: [{ nome: "Uva", precoCentavos: 0, sabor: true, esgotado: true }] })).toMatchObject({
      max_sabores: 2, adicionais: [{ id: null, nome: "Uva", preco_centavos: 0, grupo: null, sabor: true, esgotado: true }] });
  });
});
