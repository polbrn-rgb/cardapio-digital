import { tempoDecorrido, urgencia, type Urgencia } from "@/domain/painel";
import type { PedidoPainel } from "@/lib/repositorio/tipos";
import { rotuloAdicional } from "@/domain/combo";

interface Props {
  pedido: PedidoPainel;
  agora: Date;
  onConfirmar: () => void;
  onConcluir: () => void;
  onImprimir?: () => void;
}

const corTempo: Record<Urgencia, string> = {
  normal: "bg-superficie text-texto",
  atencao: "bg-[#FDE7C7] text-[#7A3E00]",
  atrasado: "bg-[#FBD5D0] text-[#8A1C0F]",
};

export function CartaoPedido({ pedido, agora, onConfirmar, onConcluir, onImprimir }: Props) {
  const aguardando = pedido.status === "aguardando_confirmacao";
  return (
    <article aria-label={`Pedido da mesa ${pedido.mesa}`}
      className={`flex flex-col gap-3 rounded-card bg-fundo p-4 shadow-[0_1px_0_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] ${aguardando ? "ring-2 ring-destaque" : ""}`}>
      <header className="flex items-center gap-2">
        <h3 className="text-xl font-extrabold tracking-tight">Mesa {pedido.mesa}</h3>
        <span className="min-w-0 flex-1 truncate text-sm text-texto-suave">{pedido.cliente}</span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${corTempo[urgencia(pedido.criadoEm, agora)]}`}>
          {tempoDecorrido(pedido.criadoEm, agora)}
        </span>
      </header>
      <ul className="flex flex-col gap-2">
        {pedido.itens.map((item, i) => (
          <li key={i} className="flex flex-col">
            <span className="text-[17px] font-bold">{item.qtd}× {item.nome}</span>
            {item.adicionais.map((a) => <span key={a.id} className="text-sm text-texto-suave">{rotuloAdicional(a)}</span>)}
            {item.obs && <span className="mt-0.5 w-fit rounded-md bg-[#FFF3C4] px-2 py-0.5 text-sm font-semibold text-[#5C4400]">{item.obs}</span>}
          </li>
        ))}
      </ul>
      {aguardando ? (
        <div className="flex flex-col gap-2 border-t border-superficie pt-3">
          <p className="text-sm font-semibold text-destaque">1º pedido da mesa: confirme que há alguém nela.</p>
          <button type="button" onClick={onConfirmar} className="h-12 rounded-controle bg-destaque font-bold text-sobre-destaque">Confirmar mesa</button>
        </div>
      ) : (
        <div className="flex gap-2">
          {onImprimir && (
            <button type="button" onClick={onImprimir} aria-label={`Imprimir pedido da mesa ${pedido.mesa}`}
              className="h-12 rounded-controle bg-superficie px-4 font-bold">Imprimir</button>
          )}
          <button type="button" onClick={onConcluir} className="h-12 flex-1 rounded-controle bg-escuro font-bold text-sobre-escuro">Pronto</button>
        </div>
      )}
    </article>
  );
}
