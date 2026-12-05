import { describe, expect, it } from "vitest";
import { chaveItem, precoUnitario, subtotalItem } from "./item";
import type { ItemCarrinho } from "./tipos";

const burger: ItemCarrinho = {
  produtoId: "p1",
  nome: "Burger",
  precoCentavos: 3000,
  qtd: 2,
  adicionais: [
    { id: "a1", nome: "Bacon", precoCentavos: 500 },
    { id: "a2", nome: "Queijo", precoCentavos: 300 },
  ],
};

describe("precoUnitario", () => {
  it("soma o preço do produto e dos adicionais", () => {
    expect(precoUnitario(burger)).toBe(3800);
  });

  it("sem adicionais é o preço do produto", () => {
    expect(precoUnitario({ ...burger, adicionais: [] })).toBe(3000);
  });
});

describe("subtotalItem", () => {
  it("multiplica o preço unitário pela quantidade", () => {
    expect(subtotalItem(burger)).toBe(7600);
  });
});

describe("chaveItem", () => {
  it("é igual para o mesmo produto, adicionais e observação, em qualquer ordem", () => {
    const invertido = { ...burger, adicionais: [...burger.adicionais].reverse() };
    expect(chaveItem(invertido)).toBe(chaveItem(burger));
  });

  it("muda quando a observação muda", () => {
    expect(chaveItem({ ...burger, obs: "sem cebola" })).not.toBe(chaveItem(burger));
  });

  it("ignora espaços e maiúsculas na observação", () => {
    expect(chaveItem({ ...burger, obs: " Sem Cebola " })).toBe(
      chaveItem({ ...burger, obs: "sem cebola" }),
    );
  });
});
