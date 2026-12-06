import { describe, expect, it } from "vitest";
import { dividirIgual, faltaPagar, fecharCaixa, montarPagamento, totalPago, type Pagamento } from "./caixa";

const pix = (valor: number): Pagamento => ({ forma: "pix", valor, troco: 0 });

describe("quanto falta pagar", () => {
  it("soma os pagamentos e desconta do total", () => {
    expect(totalPago([pix(1000), pix(500)])).toBe(1500);
    expect(faltaPagar(2728, [pix(1000)])).toBe(1728);
  });
  it("nunca fica negativo", () => {
    expect(faltaPagar(1000, [pix(1000)])).toBe(0);
    expect(faltaPagar(0, [])).toBe(0);
  });
});

describe("montarPagamento", () => {
  it("dinheiro: o que passa do valor vira troco", () => {
    expect(montarPagamento("dinheiro", 1309, 2728, 5000)).toEqual({ forma: "dinheiro", valor: 1309, troco: 3691 });
    expect(montarPagamento("dinheiro", 1309, 2728)).toEqual({ forma: "dinheiro", valor: 1309, troco: 0 });
  });
  it("valor menor que o que falta é pagamento parcial", () => {
    expect(montarPagamento("credito", 1000, 2728)).toEqual({ forma: "credito", valor: 1000, troco: 0 });
  });
  it("nenhuma forma passa do que falta, e Pix não tem troco", () => {
    expect(() => montarPagamento("pix", 3000, 2728)).toThrow("passa do que falta");
    expect(montarPagamento("pix", 1000, 2728, 5000)).toEqual({ forma: "pix", valor: 1000, troco: 0 });
  });
  it("recusa valor zero, quebrado, conta já paga ou dinheiro a menos", () => {
    expect(() => montarPagamento("pix", 0, 100)).toThrow("maior que zero");
    expect(() => montarPagamento("pix", 10.5, 100)).toThrow("maior que zero");
    expect(() => montarPagamento("dinheiro", 100, 0)).toThrow("já está paga");
    expect(() => montarPagamento("dinheiro", 100, 100, 50)).toThrow("menor que o valor");
  });
});

describe("dividirIgual", () => {
  it("divide e dá os centavos que sobram às primeiras partes", () => {
    expect(dividirIgual(1000, 3)).toEqual([334, 333, 333]);
    expect(dividirIgual(2728, 2)).toEqual([1364, 1364]);
  });
  it("a soma das partes é sempre o total", () => {
    expect(dividirIgual(9999, 7).reduce((a, b) => a + b)).toBe(9999);
  });
  it("recusa menos de 1 pessoa", () => {
    expect(() => dividirIgual(100, 0)).toThrow();
  });
});

describe("fecharCaixa", () => {
  it("soma por forma, conta mesas e calcula o ticket médio", () => {
    const f = fecharCaixa([
      { tabId: "a", forma: "pix", valor: 3000 },
      { tabId: "a", forma: "dinheiro", valor: 1000 },
      { tabId: "b", forma: "credito", valor: 2001 },
    ]);
    expect(f.porForma).toEqual({ dinheiro: 1000, pix: 3000, debito: 0, credito: 2001 });
    expect(f.total).toBe(6001);
    expect(f.mesas).toBe(2);
    expect(f.ticketMedio).toBe(3001);
  });
  it("dia sem vendas", () => {
    expect(fecharCaixa([])).toMatchObject({ total: 0, mesas: 0, ticketMedio: 0 });
  });
});
