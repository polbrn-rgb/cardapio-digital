import type { Centavos } from "./tipos";

export const PRECO_MAXIMO: Centavos = 10_000_000;

/** Lê o que o admin digitou ("34,90", "R$ 1.234,50", "12") e devolve centavos, ou null se inválido. */
export function lerPreco(texto: string): Centavos | null {
  let limpo = texto.replace(/R\$/i, "").replace(/\s/g, "");
  if (limpo.includes(",")) limpo = limpo.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const [reais, centavos = ""] = limpo.split(".");
  const total = Number(reais) * 100 + Number(centavos.padEnd(2, "0"));
  return total <= PRECO_MAXIMO ? total : null;
}

/** Centavos no formato do campo de edição: 3490 → "34,90". */
export function precoParaCampo(centavos: Centavos): string {
  return `${Math.floor(centavos / 100)},${String(centavos % 100).padStart(2, "0")}`;
}
