"use client";

import { useState } from "react";
import { resumirConta } from "@/domain/conta";
import { formatarMoeda } from "@/domain/moeda";
import type { ContaMesa } from "@/lib/repositorio/tipos";
import { LinhaItem } from "../mesa/linha-item";

/** Conta da mesa separada por pessoa, para o garçom cobrar. */
export function ContaGarcom({ conta, onFechar }: { conta: ContaMesa; onFechar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);
  const resumo = resumirConta(conta.itens, conta.taxaServico);
  return (
    <div className="flex flex-col gap-4">
      {resumo.pessoas.length === 0 && <p className="py-6 text-center text-texto-suave">Nenhum pedido nesta mesa.</p>}
      {resumo.pessoas.map((p) => (
        <section key={p.guestId} aria-label={p.nome} className="rounded-card bg-superficie p-4">
          <h3 className="flex justify-between text-lg font-extrabold">
            <span>{p.nome}</span><span>{formatarMoeda(p.total)}</span>
          </h3>
          <ul className="divide-y divide-fundo">{p.itens.map((item, i) => <LinhaItem key={i} item={item} />)}</ul>
          <p className="text-sm text-texto-suave">Subtotal {formatarMoeda(p.subtotal)} + serviço {formatarMoeda(p.taxa)}</p>
        </section>
      ))}
      <p className="flex justify-between text-xl font-extrabold">
        <span>Total da mesa</span><span data-testid="total-mesa">{formatarMoeda(resumo.total)}</span>
      </p>
      <button type="button" onClick={() => (confirmando ? onFechar() : setConfirmando(true))}
        className={`h-14 rounded-[18px] font-bold ${confirmando ? "bg-destaque text-sobre-destaque" : "bg-escuro text-sobre-escuro"}`}>
        {confirmando ? "Toque de novo para fechar" : "Fechar mesa"}
      </button>
    </div>
  );
}
