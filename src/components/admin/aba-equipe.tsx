"use client";

import { useState } from "react";
import { adicionarMembro, removerMembro } from "@/app/r/[slug]/admin/acoes";
import type { Papel } from "@/lib/repositorio/tipos-admin";
import { BotaoConfirmar } from "../ui/botao-confirmar";
import { botaoPrincipal, campo, cartao, rotulo } from "./estilo";
import type { PropsAba } from "./tipos";

const PAPEIS: Record<Papel, string> = { admin: "Administrador", cozinha: "Cozinha", garcom: "Garçom" };

export function AbaEquipe({ slug, dados, aplicar, avisar }: PropsAba) {
  const [email, setEmail] = useState("");
  const [papel, setPapel] = useState<Papel>("garcom");
  const [senha, setSenha] = useState<{ email: string; senha: string } | null>(null);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    const r = await adicionarMembro(slug, email, papel);
    if (!r.ok) return avisar(r.erro);
    await aplicar(Promise.resolve({ ok: true, dados: r.dados.dados }), "Acesso liberado.");
    setSenha(r.dados.senhaProvisoria ? { email: email.trim().toLowerCase(), senha: r.dados.senhaProvisoria } : null);
    setEmail("");
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col divide-y divide-superficie">
        {dados.equipe.map((m) => (
          <li key={m.userId} className="flex min-h-14 items-center gap-3">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold">{m.email}</span>
              <span className="text-sm text-texto-suave">{PAPEIS[m.papel]}</span>
            </span>
            <BotaoConfirmar rotulo="Remover" confirmar="Confirmar" onConfirmar={() => aplicar(removerMembro(slug, m.userId), "Acesso removido.")}
              className="h-11 rounded-controle px-3 text-sm font-semibold text-texto-suave" />
          </li>
        ))}
      </ul>
      {senha && (
        <div role="status" className={`${cartao} flex flex-col gap-1 ring-2 ring-destaque`}>
          <p className="font-bold">Conta criada para {senha.email}</p>
          <p className="text-sm text-texto-suave">Passe esta senha provisória só para essa pessoa (ela não aparece de novo):</p>
          <p className="font-mono text-2xl font-bold tracking-wider select-all">{senha.senha}</p>
        </div>
      )}
      <form onSubmit={adicionar} className="flex flex-col gap-3">
        <h2 className="text-lg font-extrabold">Dar acesso</h2>
        <label className={rotulo}>E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="off" className={campo} />
        </label>
        <label className={rotulo}>Função
          <select value={papel} onChange={(e) => setPapel(e.target.value as Papel)} className={campo}>
            {Object.entries(PAPEIS).map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
          </select>
        </label>
        <button type="submit" className={botaoPrincipal}>Dar acesso</button>
      </form>
    </div>
  );
}
