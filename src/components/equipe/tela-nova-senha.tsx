"use client";

import { useState, type FormEvent } from "react";
import { useEnviando } from "../ui/use-enviando";
import { useHidratado } from "../ui/use-hidratado";
import { botaoEntrada, campoEntrada, telaEntrada } from "./estilo-equipe";
import { Marca } from "@/components/ui/marca";

interface Props {
  obrigatoria: boolean;
  onSalvar: (senha: string, confirmacao: string) => Promise<string | null>;
}

export function TelaNovaSenha({ obrigatoria, onSalvar }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const hidratado = useHidratado();
  const [salvando, setSalvando] = useEnviando();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    setSalvando(true);
    setErro(await onSalvar(String(dados.get("senha")), String(dados.get("confirmacao"))));
    setSalvando(false);
  }

  return (
    <main className={telaEntrada}>
      <div className="flex flex-col gap-2">
        <Marca />
        <h1 className="font-titulo text-[30px] leading-tight font-bold tracking-wide uppercase">{obrigatoria ? "Crie a sua senha" : "Trocar senha"}</h1>
        <p className="text-texto-suave">
          {obrigatoria ? "Você entrou com uma senha provisória. Escolha uma só sua para continuar." : "Mínimo de 8 caracteres, com letras e números."}
        </p>
      </div>
      <form onSubmit={enviar} className="flex flex-col gap-3">
        <label htmlFor="nova-senha" className="text-sm font-semibold">Nova senha</label>
        <input id="nova-senha" name="senha" type="password" autoComplete="new-password" required minLength={8} maxLength={72} className={campoEntrada} />
        <label htmlFor="confirmar-senha" className="text-sm font-semibold">Repita a nova senha</label>
        <input id="confirmar-senha" name="confirmacao" type="password" autoComplete="new-password" required className={campoEntrada} />
        {erro && <p role="alert" className="text-sm font-semibold text-destaque">{erro}</p>}
        <button type="submit" disabled={salvando || !hidratado} className={botaoEntrada}>{salvando ? "Salvando…" : "Salvar senha"}</button>
      </form>
    </main>
  );
}
