import { FORMAS, NOME_FORMA, type Fechamento } from "@/domain/caixa";
import { formatarMoeda } from "@/domain/moeda";

/** Fechamento do caixa do dia: total por forma, mesas atendidas e ticket médio. */
export function ResumoFechamento({ fechamento, onImprimir }: { fechamento: Fechamento; onImprimir: () => void }) {
  const linha = "flex justify-between py-2 tabular-nums";
  return (
    <div className="flex flex-col gap-4">
      <dl className="divide-y divide-superficie">
        {FORMAS.map((f) => <div key={f} className={linha}><dt>{NOME_FORMA[f]}</dt><dd>{formatarMoeda(fechamento.porForma[f])}</dd></div>)}
        <div className={`${linha} text-xl font-extrabold`}><dt>Total</dt><dd data-testid="total-dia">{formatarMoeda(fechamento.total)}</dd></div>
        <div className={linha}><dt>Mesas atendidas</dt><dd>{fechamento.mesas}</dd></div>
        <div className={linha}><dt>Ticket médio</dt><dd>{formatarMoeda(fechamento.ticketMedio)}</dd></div>
      </dl>
      <button type="button" onClick={onImprimir} className="h-14 rounded-[18px] bg-escuro font-bold text-sobre-escuro">Imprimir fechamento</button>
    </div>
  );
}
