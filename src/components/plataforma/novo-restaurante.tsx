"use client";

import { useState, type FormEvent } from "react";
import { sugerirSlug } from "@/domain/slug";
import { botaoPrincipal, campo, rotulo } from "../admin/estilo";

export interface DadosNovoRestaurante { nome: string; slug: string; email: string; pagoAte: string }

interface Props { vencimentoPadrao: string; onCriar: (d: DadosNovoRestaurante) => Promise<boolean> }

export function NovoRestaurante({ vencimentoPadrao, onCriar }: Props) {
  const vazio = { nome: "", slug: "", email: "", pagoAte: vencimentoPadrao };
  const [d, setD] = useState<DadosNovoRestaurante>(vazio);
  const [slugMexido, setSlugMexido] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    if (await onCriar(d)) { setD(vazio); setSlugMexido(false); }
    setEnviando(false);
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <h2 className="text-lg font-extrabold">Novo restaurante</h2>
      <label className={rotulo}>Nome do restaurante
        <input value={d.nome} required maxLength={60} className={campo}
          onChange={(e) => setD({ ...d, nome: e.target.value, slug: slugMexido ? d.slug : sugerirSlug(e.target.value) })} />
      </label>
      <label className={rotulo}>Endereço (/r/…)
        <input value={d.slug} required pattern="[a-z0-9\-]{2,40}" className={campo}
          onChange={(e) => { setSlugMexido(true); setD({ ...d, slug: e.target.value }); }} />
      </label>
      <label className={rotulo}>E-mail do administrador
        <input type="email" value={d.email} required autoComplete="off" className={campo} onChange={(e) => setD({ ...d, email: e.target.value })} />
      </label>
      <label className={rotulo}>Primeiro vencimento
        <input type="date" value={d.pagoAte} required className={campo} onChange={(e) => setD({ ...d, pagoAte: e.target.value })} />
      </label>
      <button type="submit" disabled={enviando} className={botaoPrincipal}>{enviando ? "Criando…" : "Criar restaurante"}</button>
    </form>
  );
}
