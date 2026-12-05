import { chaveItem, subtotalItem } from "./item";
import type { Centavos, ItemCarrinho } from "./tipos";

type Carrinho = ItemCarrinho[];

function validarQuantidade(qtd: number): void {
  if (!Number.isInteger(qtd) || qtd < 0) {
    throw new Error("A quantidade deve ser um inteiro positivo.");
  }
}

export function adicionarItem(carrinho: Carrinho, novo: ItemCarrinho): Carrinho {
  validarQuantidade(novo.qtd);
  if (novo.qtd === 0) throw new Error("A quantidade deve ser no mínimo 1.");
  const chave = chaveItem(novo);
  const existe = carrinho.some((i) => chaveItem(i) === chave);
  if (!existe) return [...carrinho, novo];
  return carrinho.map((i) => (chaveItem(i) === chave ? { ...i, qtd: i.qtd + novo.qtd } : i));
}

export function alterarQuantidade(carrinho: Carrinho, chave: string, qtd: number): Carrinho {
  validarQuantidade(qtd);
  if (qtd === 0) return removerItem(carrinho, chave);
  return carrinho.map((i) => (chaveItem(i) === chave ? { ...i, qtd } : i));
}

export function removerItem(carrinho: Carrinho, chave: string): Carrinho {
  return carrinho.filter((i) => chaveItem(i) !== chave);
}

export function totalCarrinho(carrinho: Carrinho): Centavos {
  return carrinho.reduce((soma, i) => soma + subtotalItem(i), 0);
}

export function contarItens(carrinho: Carrinho): number {
  return carrinho.reduce((soma, i) => soma + i.qtd, 0);
}
