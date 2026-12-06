import { avisoParaAdmin, type SituacaoAssinatura } from "@/domain/assinatura";

/** Faixa no topo do admin quando a mensalidade está para vencer ou atrasada. */
export function AvisoAssinatura({ situacao }: { situacao: SituacaoAssinatura }) {
  const texto = avisoParaAdmin(situacao);
  if (!texto) return null;
  const cor = situacao.situacao === "atrasada" ? "bg-red-700 text-white" : "bg-amber-100 text-amber-950";
  return <p role="note" className={`px-4 py-3 text-center text-sm font-semibold ${cor}`}>{texto}</p>;
}
