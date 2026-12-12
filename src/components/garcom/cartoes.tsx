import { formatarMoeda } from "@/domain/moeda";
import { tempoDecorrido } from "@/domain/painel";
import type { AlertaPainel, MesaAberta, PedidoPronto } from "@/lib/repositorio/tipos";

const cartao = "flex items-center gap-3 rounded-card bg-fundo p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]";
const motivo = { garcom: "Chamou o garçom", conta: "Pediu a conta" } as const;

export function CartaoChamado({ alerta, agora, onAtender }: { alerta: AlertaPainel; agora: Date; onAtender: () => void }) {
  return (
    <article aria-label={`Chamado da mesa ${alerta.mesa}`} className={cartao}>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-xl font-extrabold">Mesa {alerta.mesa}</span>
        <span className="font-semibold text-destaque">{motivo[alerta.tipo]}</span>
        <span className="truncate text-sm text-texto-suave">{[alerta.cliente, tempoDecorrido(alerta.criadoEm, agora)].filter(Boolean).join(" · ")}</span>
      </div>
      <button type="button" onClick={onAtender} className="h-12 rounded-controle bg-escuro px-5 font-bold text-sobre-escuro">Atendido</button>
    </article>
  );
}

export function CartaoPronto({ pronto, agora, onEntregar }: { pronto: PedidoPronto; agora: Date; onEntregar: () => void }) {
  return (
    <article aria-label={`Pedido pronto da mesa ${pronto.mesa}`} className={`${cartao} ring-2 ring-destaque`}>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-xl font-extrabold">Mesa {pronto.mesa}</span>
        <span className="font-semibold text-destaque">Pronto para servir</span>
        <span className="truncate text-sm text-texto-suave">{pronto.cliente} · {tempoDecorrido(pronto.prontoEm, agora)}</span>
        <ul className="mt-1 text-sm font-semibold">
          {pronto.itens.map((i, n) => <li key={n}>{i.qtd}× {i.nome}</li>)}
        </ul>
      </div>
      <button type="button" onClick={onEntregar} className="h-12 rounded-controle bg-escuro px-5 font-bold text-sobre-escuro">Entregue</button>
    </article>
  );
}

interface Pendente { tabId: string; mesa: number; clientes: string[]; itens: number }

export function CartaoConfirmar({ pendente, onConfirmar }: { pendente: Pendente; onConfirmar: () => void }) {
  return (
    <article aria-label={`Confirmar mesa ${pendente.mesa}`} className={`${cartao} ring-2 ring-destaque`}>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-xl font-extrabold">Mesa {pendente.mesa}</span>
        <span className="truncate text-sm text-texto-suave">{pendente.clientes.join(", ")} · {pendente.itens} itens</span>
      </div>
      <button type="button" onClick={onConfirmar} className="h-12 rounded-controle bg-destaque px-4 font-bold text-sobre-destaque">Confirmar mesa</button>
    </article>
  );
}

export function LinhaMesa({ mesa, onAbrir, selecionada }: { mesa: MesaAberta; onAbrir: () => void; selecionada?: boolean }) {
  return (
    <button type="button" onClick={onAbrir} aria-current={selecionada || undefined}
      className={`flex min-h-16 w-full items-center gap-3 rounded-card bg-fundo px-4 py-3 text-left shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-transform active:scale-[0.98] active:bg-superficie ${selecionada ? "ring-2 ring-destaque" : ""}`}>
      <span className="text-lg font-extrabold">Mesa {mesa.mesa}</span>
      <span className="flex min-w-0 flex-1 flex-col text-sm text-texto-suave">
        <span>{mesa.pessoas} {mesa.pessoas === 1 ? "pessoa" : "pessoas"} · {formatarMoeda(mesa.subtotalCentavos)}</span>
        {mesa.pediuConta && <span className="font-bold text-destaque">Pediu a conta</span>}
        {!mesa.confirmada && <span className="font-semibold">Aguardando confirmação</span>}
      </span>
      <span aria-hidden="true" className="text-2xl text-texto-suave">›</span>
    </button>
  );
}
