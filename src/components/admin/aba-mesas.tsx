"use client";

import { useState } from "react";
import { definirMesas } from "@/app/r/[slug]/admin/acoes";
import { botaoPrincipal, campo, cartao, rotulo } from "./estilo";
import type { PropsAba } from "./tipos";

export function AbaMesas({ slug, dados, aplicar, avisar }: PropsAba) {
  const [total, setTotal] = useState(String(dados.mesas));
  function salvar(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(total);
    if (!Number.isInteger(n) || n < 1 || n > 300) return avisar("Escolha entre 1 e 300 mesas.");
    aplicar(definirMesas(slug, n), "Mesas salvas.");
  }
  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={salvar} className="flex items-end gap-3">
        <label className={`${rotulo} flex-1`}>Quantas mesas o restaurante tem?
          <input value={total} onChange={(e) => setTotal(e.target.value)} inputMode="numeric" className={campo} />
        </label>
        <button type="submit" className={`${botaoPrincipal} h-12! w-auto!`}>Salvar</button>
      </form>
      <div className={`${cartao} flex flex-col gap-3`}>
        <p className="font-bold">QR Codes das mesas</p>
        <p className="text-sm text-texto-suave">
          Cada QR abre o cardápio já na mesa certa. Imprima, recorte e cole nas mesas {dados.mesas > 1 ? `1 a ${dados.mesas}` : "1"}.
        </p>
        <a href={`/r/${slug}/admin/qrcodes`} target="_blank" rel="noopener"
          className="flex h-12 items-center justify-center rounded-controle bg-escuro font-bold text-sobre-escuro">Abrir QR Codes para imprimir</a>
      </div>
    </div>
  );
}
