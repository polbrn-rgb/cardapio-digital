import { expect, it } from "vitest";
import { mapearCaixa, mapearPagamentosDoDia } from "./mapeamento-caixa";

it("converte a resposta do caixa_mesa", () => {
  const c = mapearCaixa({
    conta: { confirmada: true, meu_guest_id: null, taxa_servico: 10, itens: [] },
    pagamentos: [{ id: "p1", forma: "dinheiro", valor_centavos: 1309, troco_centavos: 3691, criado_em: "2026-12-06T23:00:00Z" }],
  });
  expect(c.conta.taxaServico).toBe(10);
  expect(c.pagamentos).toEqual([{ id: "p1", forma: "dinheiro", valor: 1309, troco: 3691, criadoEm: "2026-12-06T23:00:00Z" }]);
});

it("converte os pagamentos do dia", () => {
  expect(mapearPagamentosDoDia([{ tab_id: "t", forma: "pix", valor_centavos: 500 }])).toEqual([{ tabId: "t", forma: "pix", valor: 500 }]);
});
