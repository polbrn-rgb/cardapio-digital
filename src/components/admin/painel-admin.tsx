"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import type { DadosAdmin } from "@/lib/repositorio/tipos-admin";
import { sairDaEquipe } from "@/app/equipe/acoes";
import { Aviso } from "../ui/aviso";
import { useAviso } from "../ui/use-aviso";
import { AbaCardapio } from "./aba-cardapio";
import { AbaEquipe } from "./aba-equipe";
import { AbaMarca } from "./aba-marca";
import { AbaMesas } from "./aba-mesas";
import { AbaStatus } from "./aba-status";
import { botaoSecundario } from "./estilo";
import type { Aplicar } from "./tipos";
import { faixaTopo, sobreFaixa } from "../ui/estilo-app";

const ABAS = { cardapio: "Cardápio", status: "Status", marca: "Marca", mesas: "Mesas", equipe: "Equipe" } as const;
type Aba = keyof typeof ABAS;

export function PainelAdmin({ slug, inicial }: { slug: string; inicial: DadosAdmin }) {
  const [dados, setDados] = useState(inicial);
  const [aba, setAba] = useState<Aba>("cardapio");
  const [aviso, avisar] = useAviso();

  const aplicar: Aplicar = useCallback(async (acao, sucesso) => {
    const r = await acao;
    if (!r.ok) {
      avisar(r.erro);
      return false;
    }
    setDados(r.dados);
    if (sucesso) avisar(sucesso);
    return true;
  }, [avisar]);

  const props = { slug, dados, aplicar, avisar };
  return (
    <div className="min-h-dvh">
      <header className={faixaTopo}>
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 pt-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-semibold tracking-wide text-texto-suave uppercase">Administração</span>
            <h1 className="truncate text-xl font-extrabold tracking-tight">{dados.marca.nome}</h1>
          </div>
          <button type="button" onClick={() => sairDaEquipe()} className="h-10 rounded-controle px-2 text-sm font-semibold text-texto-suave">Sair</button>
        </div>
        {/* em telas bem estreitas as abas rolam dentro da barra, sem empurrar a página para o lado */}
        <nav role="tablist" aria-label="Seções do admin" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
          {(Object.keys(ABAS) as Aba[]).map((a) => (
            <button key={a} type="button" role="tab" aria-selected={a === aba} onClick={() => setAba(a)}
              className={`min-h-11 flex-1 shrink-0 rounded-controle px-1 text-sm font-semibold md:flex-none md:px-8 ${a === aba ? "bg-escuro font-bold text-sobre-escuro" : sobreFaixa}`}>
              {ABAS[a]}
            </button>
          ))}
        </nav>
      </header>
      <main role="tabpanel" aria-label={ABAS[aba]} className="mx-auto max-w-5xl px-4 pt-3 pb-16">
        {/* Tudo alinhado à esquerda com o cabeçalho; formulários ficam estreitos para ler bem no PC. */}
        {aba === "cardapio" && <div className="max-w-xl lg:max-w-none"><AbaCardapio {...props} /></div>}
        {aba !== "cardapio" && (
          <div className="max-w-xl">
            {aba === "status" && <AbaStatus {...props} />}
            {aba === "marca" && <AbaMarca {...props} />}
            {aba === "mesas" && <AbaMesas {...props} />}
            {aba === "equipe" && <AbaEquipe {...props} />}
          </div>
        )}
        <nav aria-label="Outras telas" className="mt-10 flex flex-wrap gap-2 border-t border-superficie pt-4 text-sm font-semibold">
          <Link href={`/r/${slug}/cozinha`} className={botaoSecundario + " flex items-center"}>Cozinha</Link>
          <Link href={`/r/${slug}/garcom`} className={botaoSecundario + " flex items-center"}>Garçom</Link>
          <Link href={`/r/${slug}/caixa`} className={botaoSecundario + " flex items-center"}>Caixa</Link>
          <a href={`/r/${slug}/mesa/1?novo=1`} target="_blank" rel="noopener" className={botaoSecundario + " flex items-center"}>Ver como cliente</a>
        </nav>
      </main>
      <Aviso mensagem={aviso} />
    </div>
  );
}
