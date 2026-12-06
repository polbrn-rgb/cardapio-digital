import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { podeEntrar, type Area } from "@/domain/acesso";
import { hojeNoBrasil, situacaoAssinatura, type SituacaoAssinatura } from "@/domain/assinatura";
import { repositorioEquipe, usuarioAtual } from "./sessao";

export type MotivoSemAcesso = "sem-acesso" | "bloqueado";
export type ResultadoAcesso = { ok: true; situacao: SituacaoAssinatura } | { ok: false; motivo: MotivoSemAcesso };

/** Checa login, área liberada e mensalidade antes de abrir uma tela da equipe. */
export async function acessoDaArea(slug: string, area: Area): Promise<ResultadoAcesso> {
  if (!(await usuarioAtual())) redirect(`/equipe/entrar?volta=/r/${slug}/${area}`);
  const lista = await (await repositorioEquipe()).meusRestaurantes().catch(() => []);
  const restaurante = lista.find((r) => r.slug === slug);
  if (!restaurante || !podeEntrar(restaurante, area)) return { ok: false, motivo: "sem-acesso" };
  await connection(); // a data de hoje é lida na hora do pedido
  const situacao = situacaoAssinatura(restaurante.assinatura, hojeNoBrasil());
  return situacao.situacao === "bloqueada" ? { ok: false, motivo: "bloqueado" } : { ok: true, situacao };
}
