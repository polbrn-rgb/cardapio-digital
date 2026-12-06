"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useHidratado } from "../ui/use-hidratado";
import { botaoEntrada, campoEntrada, linkDiscreto, telaEntrada } from "./estilo-equipe";
import { Marca } from "@/components/ui/marca";

interface Props {
  expirado: boolean;
  onEnviar: (email: string) => Promise<void>;
}

export function TelaEsqueci({ expirado, onEnviar }: Props) {
  const [enviado, setEnviado] = useState(false);
  const hidratado = useHidratado();
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);
    await onEnviar(String(new FormData(e.currentTarget).get("email")));
    setEnviando(false);
    setEnviado(true);
  }

  return (
    <main className={telaEntrada}>
      <div className="flex flex-col gap-2">
        <Marca />
        <h1 className="font-titulo text-[30px] leading-tight font-bold tracking-wide uppercase">Esqueci minha senha</h1>
        {expirado && <p role="alert" className="font-semibold text-destaque">Esse link expirou ou já foi usado. Peça outro.</p>}
      </div>
      {enviado ? (
        <p role="status" className="text-texto-suave">
          Se esse e-mail tiver acesso, enviamos um link para criar uma senha nova. Se não chegar em alguns minutos
          (veja também o spam), peça ao administrador do restaurante uma senha nova.
        </p>
      ) : (
        <form onSubmit={enviar} className="flex flex-col gap-3">
          <label htmlFor="email-recuperacao" className="text-sm font-semibold">E-mail</label>
          <input id="email-recuperacao" name="email" type="email" autoComplete="username" required className={campoEntrada} />
          <button type="submit" disabled={enviando || !hidratado} className={botaoEntrada}>{enviando ? "Enviando…" : "Enviar link"}</button>
        </form>
      )}
      <Link href="/equipe/entrar" className={linkDiscreto}>Voltar para o login</Link>
    </main>
  );
}
