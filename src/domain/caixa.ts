import type { Centavos } from "./tipos";

export type FormaPagamento = "dinheiro" | "pix" | "debito" | "credito";
export const FORMAS: FormaPagamento[] = ["dinheiro", "pix", "debito", "credito"];
export const NOME_FORMA: Record<FormaPagamento, string> = { dinheiro: "Dinheiro", pix: "Pix", debito: "Débito", credito: "Crédito" };

/** Pagamento já registrado: `valor` é o que abate da conta; `troco` é o que voltou ao cliente (só dinheiro). */
export interface Pagamento { forma: FormaPagamento; valor: Centavos; troco: Centavos }

export const totalPago = (pagamentos: Pagamento[]): Centavos => pagamentos.reduce((s, p) => s + p.valor, 0);

export function faltaPagar(total: Centavos, pagamentos: Pagamento[]): Centavos {
  return Math.max(0, total - totalPago(pagamentos));
}

/**
 * Monta o pagamento de `valor` (parte ou tudo do que falta).
 * No dinheiro, `recebido` é a nota que o cliente entregou: o que passa do valor vira troco.
 */
export function montarPagamento(forma: FormaPagamento, valor: Centavos, falta: Centavos, recebido?: Centavos): Pagamento {
  if (!Number.isInteger(valor) || valor <= 0) throw new Error("Informe um valor maior que zero.");
  if (falta <= 0) throw new Error("A conta já está paga.");
  if (valor > falta) throw new Error("O valor passa do que falta pagar.");
  if (forma !== "dinheiro" || recebido === undefined) return { forma, valor, troco: 0 };
  if (recebido < valor) throw new Error("O dinheiro recebido é menor que o valor.");
  return { forma, valor, troco: recebido - valor };
}

/** Divide em partes iguais; os centavos que sobram vão para as primeiras partes. */
export function dividirIgual(total: Centavos, partes: number): Centavos[] {
  if (!Number.isInteger(partes) || partes < 1) throw new Error("Divida por 1 ou mais pessoas.");
  const base = Math.floor(total / partes);
  const resto = total - base * partes;
  return Array.from({ length: partes }, (_, i) => base + (i < resto ? 1 : 0));
}

export interface PagamentoDoDia { tabId: string; forma: FormaPagamento; valor: Centavos }

export interface Fechamento {
  porForma: Record<FormaPagamento, Centavos>;
  total: Centavos;
  mesas: number;
  ticketMedio: Centavos;
}

/** Fechamento do caixa: total por forma, mesas atendidas (com algum pagamento) e ticket médio por mesa. */
export function fecharCaixa(pagamentos: PagamentoDoDia[]): Fechamento {
  const porForma = Object.fromEntries(FORMAS.map((f) => [f, 0])) as Record<FormaPagamento, Centavos>;
  pagamentos.forEach((p) => (porForma[p.forma] += p.valor));
  const total = totalPago(pagamentos.map((p) => ({ ...p, troco: 0 })));
  const mesas = new Set(pagamentos.map((p) => p.tabId)).size;
  return { porForma, total, mesas, ticketMedio: mesas ? Math.round(total / mesas) : 0 };
}
