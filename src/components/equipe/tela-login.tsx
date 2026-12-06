"use client";

import { useState, type FormEvent } from "react";

interface Props {
  onEntrar: (email: string, senha: string) => Promise<string | null>;
}

export function TelaLogin({ onEntrar }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    setEntrando(true);
    const resultado = await onEntrar(String(dados.get("email")), String(dados.get("senha")));
    setEntrando(false);
    setErro(resultado);
  }

  const campo = "h-14 rounded-2xl bg-superficie px-4 text-base outline-none focus:ring-2 focus:ring-destaque";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">Área da equipe</h1>
        <p className="text-texto-suave">Cozinha, garçons e administração.</p>
      </div>
      <form onSubmit={enviar} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm font-semibold">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={campo} />
        <label htmlFor="senha" className="text-sm font-semibold">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required className={campo} />
        {erro && <p role="alert" className="text-sm font-semibold text-destaque">{erro}</p>}
        <button type="submit" disabled={entrando} className="mt-2 h-14 rounded-[18px] bg-escuro font-bold text-sobre-escuro disabled:opacity-60">
          {entrando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
