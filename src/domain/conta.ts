import { subtotalItem } from "./item";
import { calcularTaxaServico } from "./taxa-servico";
import type { Centavos, ItemConta } from "./tipos";

export interface ResumoPessoa {
  guestId: string;
  nome: string;
  itens: ItemConta[];
  subtotal: Centavos;
  taxa: Centavos;
  total: Centavos;
}

export interface ResumoConta {
  pessoas: ResumoPessoa[];
  subtotal: Centavos;
  taxa: Centavos;
  total: Centavos;
}

function agruparPorPessoa(itens: ItemConta[]): Map<string, ItemConta[]> {
  const grupos = new Map<string, ItemConta[]>();
  for (const item of itens) {
    grupos.set(item.guestId, [...(grupos.get(item.guestId) ?? []), item]);
  }
  return grupos;
}

function resumirPessoa(itens: ItemConta[], percentualTaxa: number): ResumoPessoa {
  const subtotal = itens.reduce((s, i) => s + subtotalItem(i), 0);
  const taxa = calcularTaxaServico(subtotal, percentualTaxa);
  const { guestId, nomeCliente } = itens[0];
  return { guestId, nome: nomeCliente, itens, subtotal, taxa, total: subtotal + taxa };
}

/** Conta da mesa: total por pessoa e total geral (soma das pessoas). */
export function resumirConta(itens: ItemConta[], percentualTaxa: number): ResumoConta {
  const pessoas = [...agruparPorPessoa(itens).values()].map((g) =>
    resumirPessoa(g, percentualTaxa),
  );
  const somar = (campo: "subtotal" | "taxa" | "total") =>
    pessoas.reduce((s, p) => s + p[campo], 0);
  return { pessoas, subtotal: somar("subtotal"), taxa: somar("taxa"), total: somar("total") };
}
