import { describe, expect, it } from "vitest";
import {
  adicionarItem,
  alterarQuantidade,
  contarItens,
  removerItem,
  totalCarrinho,
} from "./carrinho";
import { chaveItem } from "./item";
import type { ItemCarrinho } from "./tipos";

const suco: ItemCarrinho = {
  produtoId: "p2",
  nome: "Suco",
  precoCentavos: 900,
  qtd: 1,
  adicionais: [],
};
const pizza: ItemCarrinho = { ...suco, produtoId: "p3", nome: "Pizza", precoCentavos: 5000 };

describe("adicionarItem", () => {
  it("adiciona ao carrinho vazio", () => {
    expect(adicionarItem([], suco)).toEqual([suco]);
  });

  it("soma a quantidade quando o item é igual", () => {
    const carrinho = adicionarItem([suco], { ...suco, qtd: 2 });
    expect(carrinho).toHaveLength(1);
    expect(carrinho[0].qtd).toBe(3);
  });

  it("mantém separado quando a observação é diferente", () => {
    expect(adicionarItem([suco], { ...suco, obs: "sem gelo" })).toHaveLength(2);
  });

  it("não altera o carrinho original", () => {
    const original = [suco];
    adicionarItem(original, suco);
    expect(original[0].qtd).toBe(1);
  });

  it("rejeita quantidade menor que 1", () => {
    expect(() => adicionarItem([], { ...suco, qtd: 0 })).toThrow("quantidade");
  });
});

describe("alterarQuantidade", () => {
  it("define a nova quantidade", () => {
    expect(alterarQuantidade([suco], chaveItem(suco), 4)[0].qtd).toBe(4);
  });

  it("remove o item quando a quantidade é zero", () => {
    expect(alterarQuantidade([suco, pizza], chaveItem(suco), 0)).toEqual([pizza]);
  });
});

describe("removerItem", () => {
  it("remove pelo identificador", () => {
    expect(removerItem([suco, pizza], chaveItem(pizza))).toEqual([suco]);
  });
});

describe("totais do carrinho", () => {
  const carrinho = [{ ...suco, qtd: 2 }, pizza];

  it("soma o total em centavos", () => {
    expect(totalCarrinho(carrinho)).toBe(6800);
  });

  it("conta a quantidade de itens", () => {
    expect(contarItens(carrinho)).toBe(3);
  });

  it("carrinho vazio tem total zero", () => {
    expect(totalCarrinho([])).toBe(0);
  });
});
