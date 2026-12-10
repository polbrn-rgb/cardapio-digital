"use client";

import { useState } from "react";
import { criarRestaurante, definirBloqueio, novaSenhaAdmin, registrarPagamento } from "@/app/plataforma/acoes";
import { sairDaEquipe } from "@/app/equipe/acoes";
import type { RestaurantePlataforma } from "@/lib/repositorio/tipos-plataforma";
import type { Resultado } from "@/lib/resultado";
import { CartaoSenha } from "../equipe/cartao-senha";
import { Aviso } from "../ui/aviso";
import { useAviso } from "../ui/use-aviso";
import { CartaoRestaurante } from "./cartao-restaurante";
import { NovoRestaurante, type DadosNovoRestaurante } from "./novo-restaurante";
import { faixaTopo } from "../ui/estilo-app";

interface Props { inicial: RestaurantePlataforma[]; hoje: string; vencimentoPadrao: string }

/** Painel do dono do sistema: restaurantes clientes, mensalidade e bloqueio. */
export function PainelPlataforma({ inicial, hoje, vencimentoPadrao }: Props) {
  const [lista, setLista] = useState(inicial);
  const [senha, setSenha] = useState<{ email: string; senha: string; nova?: boolean } | null>(null);
  const [aviso, avisar] = useAviso();

  async function aplicar(acao: Promise<Resultado<RestaurantePlataforma[]>>, sucesso: string) {
    const r = await acao;
    if (!r.ok) return avisar(r.erro);
    setLista(r.dados);
    avisar(sucesso);
  }

  async function gerarSenha(slug: string) {
    const r = await novaSenhaAdmin(slug);
    if (!r.ok) return avisar(r.erro);
    setSenha({ ...r.dados, nova: true });
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }

  async function criar(d: DadosNovoRestaurante) {
    const r = await criarRestaurante(d.nome, d.slug, d.email, d.pagoAte);
    if (!r.ok) { avisar(r.erro); return false; }
    setLista(r.dados.restaurantes);
    setSenha(r.dados.senhaProvisoria ? { email: d.email.trim().toLowerCase(), senha: r.dados.senhaProvisoria } : null);
    avisar("Restaurante criado.");
    return true;
  }

  return (
    <div className="min-h-dvh">
      <header className={`${faixaTopo} flex items-center gap-2 px-4 py-3`}>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs font-semibold tracking-wide text-texto-suave uppercase">Zero Espera · Plataforma</span>
          <h1 className="truncate font-titulo text-xl font-bold tracking-wide uppercase">Restaurantes ({lista.length})</h1>
        </div>
        <button type="button" onClick={() => sairDaEquipe()} className="h-10 rounded-controle px-2 text-sm font-semibold text-texto-suave">Sair</button>
      </header>
      <main className="mx-auto flex max-w-xl flex-col gap-8 px-4 pt-3 pb-16 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:px-6">
        <ul className="flex flex-col gap-3">
          {lista.map((r) => (
            <CartaoRestaurante key={r.slug} restaurante={r} hoje={hoje}
              onPagar={() => aplicar(registrarPagamento(r.slug, 1), "Pagamento registrado.")}
              onNovaSenha={() => gerarSenha(r.slug)}
              onBloquear={(b) => aplicar(definirBloqueio(r.slug, b), b ? "Restaurante bloqueado." : "Restaurante desbloqueado.")} />
          ))}
        </ul>
        <div className="flex flex-col gap-8 lg:sticky lg:top-20">
          {senha && <CartaoSenha {...senha} />}
          <NovoRestaurante vencimentoPadrao={vencimentoPadrao} onCriar={criar} />
        </div>
      </main>
      <Aviso mensagem={aviso} />
    </div>
  );
}
