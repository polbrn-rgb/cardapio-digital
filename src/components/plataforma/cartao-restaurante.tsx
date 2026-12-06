import { formatarData, rotuloSituacao, situacaoAssinatura, type Situacao } from "@/domain/assinatura";
import type { RestaurantePlataforma } from "@/lib/repositorio/tipos-plataforma";
import { BotaoConfirmar } from "../ui/botao-confirmar";

const COR: Record<Situacao, string> = {
  em_dia: "bg-emerald-100 text-emerald-900", vencendo: "bg-amber-100 text-amber-950",
  atrasada: "bg-orange-100 text-orange-950", bloqueada: "bg-red-700 text-white",
};
const botao = "min-h-11 flex-1 rounded-controle bg-superficie px-3 text-sm font-semibold";

interface Props {
  restaurante: RestaurantePlataforma;
  hoje: string;
  onPagar: () => void;
  onBloquear: (bloquear: boolean) => void;
  onNovaSenha: () => void;
}

export function CartaoRestaurante({ restaurante: r, hoje, onPagar, onBloquear, onNovaSenha }: Props) {
  const situacao = situacaoAssinatura(r.assinatura, hoje);
  return (
    <li aria-label={r.nome} className="flex flex-col gap-3 rounded-card bg-fundo p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-lg font-extrabold">{r.nome}</h2>
          <span className="truncate text-sm text-texto-suave">/r/{r.slug} · {r.adminEmail ?? "sem admin"}</span>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${COR[situacao.situacao]}`}>{rotuloSituacao(situacao)}</span>
      </div>
      <p className="text-sm">{r.assinatura.pagoAte ? `Pago até ${formatarData(r.assinatura.pagoAte)}` : "Sem vencimento (cortesia)"}</p>
      <div className="flex gap-2">
        <BotaoConfirmar rotulo="+1 mês pago" confirmar="Confirmar pagamento" onConfirmar={onPagar} className={botao} />
        <BotaoConfirmar rotulo={r.assinatura.bloqueado ? "Desbloquear" : "Bloquear"} confirmar="Confirmar"
          onConfirmar={() => onBloquear(!r.assinatura.bloqueado)} className={botao} />
      </div>
      {r.adminEmail && (
        <BotaoConfirmar rotulo="Nova senha do admin" confirmar="Gerar senha nova" onConfirmar={onNovaSenha}
          className="min-h-11 rounded-controle text-sm font-semibold text-texto-suave" />
      )}
    </li>
  );
}
