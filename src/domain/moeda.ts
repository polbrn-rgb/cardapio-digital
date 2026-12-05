const formatador = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Converte um valor em centavos (inteiro) para texto em reais. */
export function formatarMoeda(centavos: number): string {
  if (!Number.isInteger(centavos)) {
    throw new Error("O valor deve ser em centavos (inteiro).");
  }
  return formatador.format(centavos / 100);
}
