"use client";

import { useState } from "react";
import { dividirIgual, FORMAS, montarPagamento, NOME_FORMA, type FormaPagamento, type Pagamento } from "@/domain/caixa";
import type { ResumoPessoa } from "@/domain/conta";
import { formatarMoeda } from "@/domain/moeda";
import { lerPreco, precoParaCampo } from "@/domain/preco";

interface Props { falta: number; pessoas: ResumoPessoa[]; onRegistrar: (p: Pagamento) => Promise<void> }

const campo = "h-14 rounded-controle bg-superficie px-4 text-2xl font-extrabold tabular-nums outline-none focus:ring-2 focus:ring-destaque";
const chip = (ativo: boolean) => `h-11 rounded-controle px-3 text-sm font-bold ${ativo ? "bg-escuro text-sobre-escuro" : "bg-superficie"}`;

/** Registra um pagamento: forma, valor, atalhos para dividir a conta e, no dinheiro, o troco. */
export function FormPagamento({ falta, pessoas, onRegistrar }: Props) {
  const [forma, setForma] = useState<FormaPagamento>("pix");
  const [texto, setTexto] = useState(precoParaCampo(falta));
  const [nota, setNota] = useState("");
  const [partes, setPartes] = useState(2);
  const [enviando, setEnviando] = useState(false);
  const valor = lerPreco(texto);
  let pagamento: Pagamento | null = null;
  let erro = valor === null ? "Valor inválido." : "";
  const recebido = forma === "dinheiro" && nota ? lerPreco(nota) : undefined;
  if (recebido === null) erro = "Valor recebido inválido.";
  try { if (valor !== null && recebido !== null) pagamento = montarPagamento(forma, valor, falta, recebido); } catch (e) { erro = (e as Error).message; }

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    if (!pagamento) return;
    setEnviando(true);
    await onRegistrar(pagamento).finally(() => setEnviando(false));
  }

  return (
    <form onSubmit={registrar} aria-label="Receber pagamento" className="flex flex-col gap-3 border-t border-superficie pt-4">
      <div role="group" aria-label="Forma de pagamento" className="grid grid-cols-4 gap-1.5">
        {FORMAS.map((f) => <button key={f} type="button" aria-pressed={forma === f} onClick={() => setForma(f)} className={chip(forma === f)}>{NOME_FORMA[f]}</button>)}
      </div>
      <label className="flex flex-col gap-1 text-sm font-bold">
        Valor a pagar
        <input inputMode="decimal" value={texto} onChange={(e) => setTexto(e.target.value)} className={campo} />
      </label>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => setTexto(precoParaCampo(falta))} className={chip(false)}>Tudo</button>
        {pessoas.length > 1 && pessoas.filter((p) => p.total <= falta).map((p) => (
          <button key={p.guestId} type="button" onClick={() => setTexto(precoParaCampo(p.total))} className={chip(false)}>{p.nome}</button>
        ))}
        <span className="flex items-center gap-1 rounded-controle bg-superficie pl-1">
          <button type="button" aria-label="Menos pessoas" onClick={() => setPartes(Math.max(2, partes - 1))} className="size-11 text-lg font-bold">−</button>
          <button type="button" onClick={() => setTexto(precoParaCampo(dividirIgual(falta, partes)[0]))} className="h-11 min-w-11 px-1 text-sm font-bold">÷ {partes}</button>
          <button type="button" aria-label="Mais pessoas" onClick={() => setPartes(Math.min(20, partes + 1))} className="size-11 text-lg font-bold">+</button>
        </span>
      </div>
      {forma === "dinheiro" && (
        <label className="flex flex-col gap-1 text-sm font-bold">
          Dinheiro recebido (para o troco)
          <input inputMode="decimal" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Opcional" className={campo} />
        </label>
      )}
      {pagamento?.troco ? <p className="text-lg font-extrabold">Troco: <span data-testid="troco">{formatarMoeda(pagamento.troco)}</span></p> : null}
      {erro && texto && <p role="alert" className="text-sm font-semibold text-destaque">{erro}</p>}
      <button type="submit" disabled={!pagamento || enviando}
        className="h-14 rounded-[18px] bg-destaque font-bold text-sobre-destaque transition-transform active:scale-[0.98] disabled:opacity-50">
        {pagamento ? `Receber ${formatarMoeda(pagamento.valor)}` : "Receber"}
      </button>
    </form>
  );
}
