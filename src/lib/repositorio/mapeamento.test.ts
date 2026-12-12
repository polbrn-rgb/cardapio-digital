import { describe, expect, it } from "vitest";
import { mapearConta, mapearProduto, mapearRestauranteEquipe } from "./mapeamento";

describe("mapearProduto", () => {
  it("converte a linha do banco para o domínio", () => {
    const linha = {
      id: "p1", category_id: "c1", nome: "Burger", descricao: null, preco_centavos: 3000,
      foto_url: null, ativo: true, addons: [{ id: "a1", nome: "Bacon", preco_centavos: 500 }],
    };
    expect(mapearProduto(linha)).toEqual({
      id: "p1", categoriaId: "c1", nome: "Burger", descricao: undefined, precoCentavos: 3000,
      fotoUrl: undefined, ativo: true, adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 500 }],
    });
  });

  it("traz sabores, esgotado e quantos sabores o cliente escolhe", () => {
    const linha = {
      id: "p", category_id: "c", nome: "Suco", descricao: null, preco_centavos: 1000, foto_url: null, ativo: true, max_sabores: 2,
      addons: [{ id: "u", nome: "Uva", preco_centavos: 0, sabor: true, esgotado: true }, { id: "k", nome: "Kiwi", preco_centavos: 0, sabor: true, esgotado: false }],
    };
    expect(mapearProduto(linha)).toMatchObject({ maxSabores: 2, adicionais: [
      { id: "u", nome: "Uva", precoCentavos: 0, sabor: true, esgotado: true }, { id: "k", nome: "Kiwi", precoCentavos: 0, sabor: true },
    ] });
    expect(mapearProduto({ ...linha, max_sabores: 1 }).maxSabores).toBeUndefined();
  });
});

describe("mapearConta", () => {
  it("converte a resposta de ver_conta", () => {
    const conta = mapearConta({
      confirmada: false, meu_guest_id: "g1", taxa_servico: 10,
      itens: [{
        guest_id: "g1", nome_cliente: "Ana", produto_id: "p1", nome: "Burger", preco_unit_centavos: 3000,
        qtd: 2, adicionais: [{ id: "a1", nome: "Bacon", preco_centavos: 500 }], obs: null, status: "realizado",
      }],
    });
    expect(conta).toEqual({
      confirmada: false, meuGuestId: "g1", taxaServico: 10,
      itens: [{
        guestId: "g1", nomeCliente: "Ana", produtoId: "p1", nome: "Burger", precoCentavos: 3000, qtd: 2,
        adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 500 }], obs: undefined, status: "realizado",
      }],
    });
  });
});

describe("mapearPainel", () => {
  it("converte a resposta de painel()", async () => {
    const { mapearPainel } = await import("./mapeamento");
    expect(mapearPainel({
      pedidos: [{ id: "o1", tab_id: "t1", mesa: 3, cliente: "Ana", status: "realizado", criado_em: "2026-12-06T20:00:00Z",
        itens: [{ nome: "Burger", qtd: 2, adicionais: [{ id: "a1", nome: "Bacon", preco_centavos: 500 }], obs: null }] }],
      prontos: [{ id: "o0", tab_id: "t1", mesa: 3, cliente: "Ana", pronto_em: "2026-12-06T19:58:00Z", itens: [{ nome: "Suco", qtd: 1 }] }],
      alertas: [{ id: "x1", mesa: 3, cliente: null, tipo: "conta", criado_em: "2026-12-06T20:01:00Z" }],
    })).toEqual({
      pedidos: [{ id: "o1", tabId: "t1", mesa: 3, cliente: "Ana", status: "realizado", criadoEm: "2026-12-06T20:00:00Z",
        itens: [{ nome: "Burger", qtd: 2, adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 500 }], obs: undefined }] }],
      prontos: [{ id: "o0", tabId: "t1", mesa: 3, cliente: "Ana", prontoEm: "2026-12-06T19:58:00Z", itens: [{ nome: "Suco", qtd: 1 }] }],
      alertas: [{ id: "x1", mesa: 3, cliente: undefined, tipo: "conta", criadoEm: "2026-12-06T20:01:00Z" }],
    });
  });

  it("banco ainda sem a migração 0016 (sem 'prontos') vira lista vazia", async () => {
    const { mapearPainel } = await import("./mapeamento");
    expect(mapearPainel({ pedidos: [], alertas: [] }).prontos).toEqual([]);
  });
});

describe("mapearMesas", () => {
  it("converte a resposta de mesas_abertas()", async () => {
    const { mapearMesas } = await import("./mapeamento");
    expect(mapearMesas([{ tab_id: "t1", mesa: 4, confirmada: true, aberta_em: "2026-12-06T20:00:00Z", pessoas: 2, subtotal_centavos: 10000, pediu_conta: false }]))
      .toEqual([{ tabId: "t1", mesa: 4, confirmada: true, abertaEm: "2026-12-06T20:00:00Z", pessoas: 2, subtotalCentavos: 10000, pediuConta: false }]);
  });
});

describe("mapearRestauranteEquipe", () => {
  it("junta papel, áreas e mensalidade", () => {
    expect(mapearRestauranteEquipe({ slug: "bar", nome: "Bar", papel: "equipe", areas: null, pago_ate: "2027-01-10", bloqueado: false }))
      .toEqual({ slug: "bar", nome: "Bar", papel: "equipe", areas: [], assinatura: { pagoAte: "2027-01-10", bloqueado: false } });
  });
});

describe("mapearStatus", () => {
  it("converte as linhas de status_fotos", async () => {
    const { mapearStatus } = await import("./mapeamento");
    expect(mapearStatus([
      { id: "s1", foto_url: "https://x/a.webp", legenda: "Oi", criado_em: "2026-12-12T19:00:00Z" },
      { id: "s2", foto_url: "https://x/b.webp", legenda: null, criado_em: "2026-12-12T19:05:00Z" },
    ])).toEqual([
      { id: "s1", fotoUrl: "https://x/a.webp", legenda: "Oi", criadoEm: "2026-12-12T19:00:00Z" },
      { id: "s2", fotoUrl: "https://x/b.webp", legenda: undefined, criadoEm: "2026-12-12T19:05:00Z" },
    ]);
  });
});
