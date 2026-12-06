"use client";

import { useState } from "react";
import { adicionarMembro, removerMembro } from "@/app/r/[slug]/admin/acoes";
import { AREAS_EQUIPE, NOME_AREA, type AreaEquipe } from "@/domain/acesso";
import type { MembroEquipe } from "@/lib/repositorio/tipos-admin";
import { BotaoConfirmar } from "../ui/botao-confirmar";
import { botaoPrincipal, campo, cartao, rotulo } from "./estilo";
import type { PropsAba } from "./tipos";

const alternar = (areas: AreaEquipe[], area: AreaEquipe) => (areas.includes(area) ? areas.filter((a) => a !== area) : [...areas, area]);

function Areas({ marcadas, onMudar, nome }: { marcadas: AreaEquipe[]; onMudar: (areas: AreaEquipe[]) => void; nome: string }) {
  return (
    <div role="group" aria-label={`Áreas de ${nome}`} className="flex gap-2">
      {AREAS_EQUIPE.map((area) => (
        <label key={area} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-controle bg-superficie px-3 text-sm font-semibold has-checked:bg-escuro has-checked:text-sobre-escuro">
          <input type="checkbox" checked={marcadas.includes(area)} onChange={() => onMudar(alternar(marcadas, area))} className="size-4 accent-destaque" />
          {NOME_AREA[area]}
        </label>
      ))}
    </div>
  );
}

export function AbaEquipe({ slug, dados, aplicar, avisar }: PropsAba) {
  const [email, setEmail] = useState("");
  const [areas, setAreas] = useState<AreaEquipe[]>(["garcom"]);
  const [senha, setSenha] = useState<{ email: string; senha: string } | null>(null);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    const r = await adicionarMembro(slug, email, areas);
    if (!r.ok) return avisar(r.erro);
    await aplicar(Promise.resolve({ ok: true, dados: r.dados.dados }), "Acesso liberado.");
    setSenha(r.dados.senhaProvisoria ? { email: email.trim().toLowerCase(), senha: r.dados.senhaProvisoria } : null);
    setEmail("");
  }

  async function mudarAreas(m: MembroEquipe, novas: AreaEquipe[]) {
    if (!novas.length) return avisar("Marque pelo menos uma área. Para tirar o acesso, toque em Remover.");
    const r = await adicionarMembro(slug, m.email, novas);
    await aplicar(Promise.resolve(r.ok ? { ok: true, dados: r.dados.dados } : r), "Acesso atualizado.");
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col divide-y divide-superficie">
        {dados.equipe.map((m) => (
          <li key={m.userId} className="flex flex-col gap-2 py-3">
            <div className="flex min-h-11 items-center gap-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold">{m.email}</span>
                {m.papel === "admin" && <span className="text-sm text-texto-suave">Administrador · acesso a tudo</span>}
              </span>
              {m.papel !== "admin" && (
                <BotaoConfirmar rotulo="Remover" confirmar="Confirmar" onConfirmar={() => aplicar(removerMembro(slug, m.userId), "Acesso removido.")}
                  className="h-11 rounded-controle px-3 text-sm font-semibold text-texto-suave" />
              )}
            </div>
            {m.papel !== "admin" && <Areas nome={m.email} marcadas={m.areas} onMudar={(novas) => mudarAreas(m, novas)} />}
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
        <span className={rotulo}>Pode entrar em</span>
        <Areas nome="novo acesso" marcadas={areas} onMudar={setAreas} />
        <button type="submit" disabled={!areas.length} className={botaoPrincipal}>Dar acesso</button>
      </form>
    </div>
  );
}
