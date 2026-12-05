import type { Centavos } from "./tipos";

export function calcularTaxaServico(subtotal: Centavos, percentual: number): Centavos {
  if (percentual < 0 || percentual > 100) {
    throw new Error("O percentual deve estar entre 0 e 100.");
  }
  return Math.round((subtotal * percentual) / 100);
}
