"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { validarNomeCliente } from "@/domain/cliente";
import { useTextos } from "@/i18n";

interface Props {
  restaurante: string;
  mesa: number;
  /** Falso enquanto o app ainda carrega no celular (evita enviar antes da hora). */
  pronto: boolean;
  onEntrar: (nome: string) => Promise<string | null>;
  /** Fica no topo (ex.: seletor de idioma). */
  extra?: ReactNode;
}

export function TelaNome({ restaurante, mesa, pronto, onEntrar, extra }: Props) {
  const t = useTextos();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const resultado = validarNomeCliente(nome);
    if (!resultado.ok) return setErro(t.erroNome[resultado.codigo]);
    setEntrando(true);
    const erroServidor = await onEntrar(resultado.nome);
    setEntrando(false);
    setErro(erroServidor);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-between px-6 pt-16 pb-8 lg:justify-center lg:gap-12">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-controle bg-superficie px-3 py-1.5 text-sm font-bold">{t.mesa(mesa)}</span>
          {extra}
        </div>
        <h1 className="font-titulo text-[34px] leading-tight font-extrabold tracking-tight">{restaurante}</h1>
        <p className="text-texto-suave">{t.comoChamar}</p>
      </div>
      <form onSubmit={enviar} noValidate className="flex flex-col gap-3">
        <label htmlFor="nome" className="text-sm font-semibold">{t.seuNome}</label>
        <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="given-name"
          maxLength={40} enterKeyHint="go" aria-invalid={!!erro} aria-describedby={erro ? "erro-nome" : undefined}
          className="h-14 rounded-2xl bg-superficie px-4 text-base outline-none focus:ring-2 focus:ring-destaque" />
        {erro && <p id="erro-nome" role="alert" className="text-sm font-semibold text-destaque">{erro}</p>}
        <button type="submit" disabled={entrando || !pronto}
          className="mt-2 h-14 rounded-[18px] bg-escuro text-base font-bold text-sobre-escuro disabled:opacity-60">
          {!pronto ? t.carregando : entrando ? t.entrando : t.verCardapio}
        </button>
      </form>
    </main>
  );
}
