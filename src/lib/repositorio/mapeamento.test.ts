import { describe, expect, it } from "vitest";
import { mapearConta, mapearProduto } from "./mapeamento";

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
