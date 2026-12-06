"use client";

import { useState } from "react";
import { resumirConta } from "@/domain/conta";
import { formatarMoeda } from "@/domain/moeda";
import { useTextos } from "@/i18n";
import type { ContaMesa } from "@/lib/repositorio/tipos";
import { LinhaItem } from "./linha-item";

interface Props {
  conta: ContaMesa;
  onPedirConta: () => void;
}

export function FolhaConta({ conta, onPedirConta }: Props) {
  const t = useTextos();
  const [aba, setAba] = useState<"meus" | "mesa">("meus");
  const itens = aba === "meus" ? conta.itens.filter((i) => i.guestId === conta.meuGuestId) : conta.itens;
  const resumo = resumirConta(itens, conta.taxaServico);
  const abaClasse = (ativa: boolean) =>
    `h-11 flex-1 rounded-controle text-sm font-bold ${ativa ? "bg-escuro text-sobre-escuro" : "text-texto"}`;

  return (
    <div className="flex flex-col gap-4">
      {!conta.confirmada && conta.itens.length > 0 && (
        <p className="rounded-controle bg-superficie p-3 text-sm">{t.aguardandoConfirmacao}</p>
      )}
      <div className="flex gap-1 rounded-[18px] bg-superficie p-1">
        <button type="button" aria-pressed={aba === "meus"} className={abaClasse(aba === "meus")} onClick={() => setAba("meus")}>{t.meusItens}</button>
        <button type="button" aria-pressed={aba === "mesa"} className={abaClasse(aba === "mesa")} onClick={() => setAba("mesa")}>{t.mesaToda}</button>
      </div>
      {resumo.pessoas.length === 0 && <p className="py-6 text-center text-texto-suave">{t.nenhumPedido}</p>}
      {resumo.pessoas.map((p) => (
        <section key={p.guestId}>
          {aba === "mesa" && (
            <h3 className="flex justify-between pt-2 font-extrabold">
              <span>{p.nome}</span><span>{formatarMoeda(p.total)}</span>
            </h3>
          )}
          <ul className="divide-y divide-superficie">
            {p.itens.map((item, i) => <LinhaItem key={i} item={item} />)}
          </ul>
        </section>
      ))}
      <dl className="flex flex-col gap-1 border-t border-superficie pt-3 text-sm">
        <div className="flex justify-between"><dt>{t.subtotal}</dt><dd>{formatarMoeda(resumo.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>{t.servico(conta.taxaServico)}</dt><dd>{formatarMoeda(resumo.taxa)}</dd></div>
        <div className="flex justify-between text-lg font-extrabold"><dt>{t.total}</dt><dd data-testid="total">{formatarMoeda(resumo.total)}</dd></div>
      </dl>
      <button type="button" onClick={onPedirConta} className="h-14 rounded-[18px] bg-escuro font-bold text-sobre-escuro">{t.pedirConta}</button>
    </div>
  );
}
