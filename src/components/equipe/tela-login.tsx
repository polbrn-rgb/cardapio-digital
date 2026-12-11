"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useEnviando } from "../ui/use-enviando";
import { useHidratado } from "../ui/use-hidratado";
import { botaoEntrada, campoEntrada as campo, linkDiscreto, telaEntrada } from "./estilo-equipe";
import { Marca } from "@/components/ui/marca";

interface Props {
  onEntrar: (email: string, senha: string) => Promise<string | null>;
}

export function TelaLogin({ onEntrar }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const hidratado = useHidratado();
  const [entrando, setEntrando] = useEnviando();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    setEntrando(true);
    const resultado = await onEntrar(String(dados.get("email")), String(dados.get("senha")));
    setEntrando(false);
    setErro(resultado);
  }

  return (
    <main className={telaEntrada}>
      <div className="flex flex-col gap-2">
        <Marca />
        <h1 className="font-titulo text-[30px] leading-tight font-bold tracking-wide uppercase">Área da equipe</h1>
        <p className="text-texto-suave">Cozinha, garçons e administração.</p>
      </div>
      <form onSubmit={enviar} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm font-semibold">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={campo} />
        <label htmlFor="senha" className="text-sm font-semibold">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required className={campo} />
        {erro && <p role="alert" className="text-sm font-semibold text-destaque">{erro}</p>}
        <button type="submit" disabled={entrando || !hidratado} className={botaoEntrada}>
          {entrando ? "Entrando…" : "Entrar"}
        </button>
        <Link href="/equipe/esqueci" className={linkDiscreto}>Esqueci minha senha</Link>
      </form>
    </main>
  );
}
