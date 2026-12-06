"use client";

import { faltaPagar, NOME_FORMA, totalPago, type Pagamento } from "@/domain/caixa";
import { resumirConta } from "@/domain/conta";
import { formatarMoeda } from "@/domain/moeda";
import type { CaixaMesa } from "@/lib/repositorio/tipos";
import { LinhaItem } from "../mesa/linha-item";
import { FormPagamento } from "./form-pagamento";

interface Props {
  caixa: CaixaMesa;
  onPagar: (p: Pagamento) => Promise<void>;
  onImprimir: () => void;
  onFechar: () => void;
}

const Linha = ({ rotulo, valor, forte }: { rotulo: string; valor: number; forte?: boolean }) => (
  <p className={`flex justify-between ${forte ? "text-xl font-extrabold" : "text-sm"}`}><span>{rotulo}</span><span className="tabular-nums">{formatarMoeda(valor)}</span></p>
);

/** Conta da mesa no caixa: itens por pessoa, total, pagamentos, quanto falta e fechamento. */
export function ContaCaixa({ caixa, onPagar, onImprimir, onFechar }: Props) {
  const resumo = resumirConta(caixa.conta.itens, caixa.conta.taxaServico);
  const falta = faltaPagar(resumo.total, caixa.pagamentos);
  return (
    <div className="flex flex-col gap-4">
      {resumo.pessoas.map((p) => (
        <details key={p.guestId} className="rounded-card bg-superficie px-4 py-3">
          <summary className="flex min-h-8 cursor-pointer items-center justify-between font-extrabold">
            <span>{p.nome}</span><span className="tabular-nums">{formatarMoeda(p.total)}</span>
          </summary>
          <ul className="divide-y divide-fundo">{p.itens.map((item, i) => <LinhaItem key={i} item={item} />)}</ul>
        </details>
      ))}
      <section aria-label="Resumo" className="flex flex-col gap-1">
        <Linha rotulo="Subtotal" valor={resumo.subtotal} />
        {resumo.taxa > 0 && <Linha rotulo={`Serviço (${caixa.conta.taxaServico}%)`} valor={resumo.taxa} />}
        <Linha rotulo="Total" valor={resumo.total} forte />
        {caixa.pagamentos.map((p) => (
          <Linha key={p.id} rotulo={`${NOME_FORMA[p.forma]}${p.troco ? ` (troco ${formatarMoeda(p.troco)})` : ""}`} valor={-p.valor} />
        ))}
        {totalPago(caixa.pagamentos) > 0 && <p className="flex justify-between text-xl font-extrabold text-destaque">
          <span>Falta pagar</span><span data-testid="falta" className="tabular-nums">{formatarMoeda(falta)}</span></p>}
      </section>
      <div className="flex gap-2">
        <button type="button" onClick={onImprimir} className="h-14 flex-1 rounded-[18px] bg-superficie font-bold">Imprimir conta</button>
        {falta === 0 && (
          <button type="button" onClick={onFechar} className="h-14 flex-1 rounded-[18px] bg-escuro font-bold text-sobre-escuro">Fechar mesa</button>
        )}
      </div>
      {falta > 0 && <FormPagamento key={falta} falta={falta} pessoas={resumo.pessoas} onRegistrar={onPagar} />}
    </div>
  );
}
