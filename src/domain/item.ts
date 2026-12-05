import type { Centavos, ItemCarrinho } from "./tipos";

export function precoUnitario(item: ItemCarrinho): Centavos {
  return item.adicionais.reduce((soma, a) => soma + a.precoCentavos, item.precoCentavos);
}

export function subtotalItem(item: ItemCarrinho): Centavos {
  return precoUnitario(item) * item.qtd;
}

/** Identifica itens iguais (produto + adicionais + observação). */
export function chaveItem(item: ItemCarrinho): string {
  const adicionais = item.adicionais.map((a) => a.id).sort().join(",");
  const obs = (item.obs ?? "").trim().toLowerCase();
  return `${item.produtoId}|${adicionais}|${obs}`;
}
