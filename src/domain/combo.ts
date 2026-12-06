import type { Adicional } from "./tipos";

/** Combo: produto com grupos de escolha obrigatória (adicionais com `grupo`). Escolhe-se exatamente 1 opção por grupo. */
export interface GrupoEscolha { nome: string; opcoes: Adicional[] }

export function gruposDeEscolha(adicionais: Adicional[]): GrupoEscolha[] {
  const grupos = new Map<string, Adicional[]>();
  for (const a of adicionais) if (a.grupo) grupos.set(a.grupo, [...(grupos.get(a.grupo) ?? []), a]);
  return [...grupos].map(([nome, opcoes]) => ({ nome, opcoes }));
}

export function separarAdicionais(adicionais: Adicional[]): { grupos: GrupoEscolha[]; extras: Adicional[] } {
  return { grupos: gruposDeEscolha(adicionais), extras: adicionais.filter((a) => !a.grupo && !a.sabor) };
}

/** Nomes dos grupos sem exatamente 1 opção escolhida. */
export function faltaEscolher(adicionais: Adicional[], escolhidos: string[]): string[] {
  return gruposDeEscolha(adicionais)
    .filter((g) => g.opcoes.filter((o) => escolhidos.includes(o.id)).length !== 1)
    .map((g) => g.nome);
}

export const rotuloAdicional = (a: Pick<Adicional, "nome" | "grupo" | "sabor">, sabor = "Sabor") =>
  a.sabor ? `${sabor}: ${a.nome}` : a.grupo ? `${a.grupo}: ${a.nome}` : `+ ${a.nome}`;
