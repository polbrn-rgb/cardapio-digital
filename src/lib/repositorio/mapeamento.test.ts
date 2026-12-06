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
      alertas: [{ id: "x1", mesa: 3, cliente: null, tipo: "conta", criado_em: "2026-12-06T20:01:00Z" }],
    })).toEqual({
      pedidos: [{ id: "o1", tabId: "t1", mesa: 3, cliente: "Ana", status: "realizado", criadoEm: "2026-12-06T20:00:00Z",
        itens: [{ nome: "Burger", qtd: 2, adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 500 }], obs: undefined }] }],
      alertas: [{ id: "x1", mesa: 3, cliente: undefined, tipo: "conta", criadoEm: "2026-12-06T20:01:00Z" }],
    });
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
