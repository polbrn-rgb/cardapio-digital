"use client";

import { useState } from "react";
import { criarRestaurante, definirBloqueio, registrarPagamento } from "@/app/plataforma/acoes";
import { sairDaEquipe } from "@/app/equipe/acoes";
import type { RestaurantePlataforma } from "@/lib/repositorio/tipos-plataforma";
import type { Resultado } from "@/lib/resultado";
import { cartao } from "../admin/estilo";
import { Aviso } from "../ui/aviso";
import { useAviso } from "../ui/use-aviso";
import { CartaoRestaurante } from "./cartao-restaurante";
import { NovoRestaurante, type DadosNovoRestaurante } from "./novo-restaurante";

interface Props { inicial: RestaurantePlataforma[]; hoje: string; vencimentoPadrao: string }

/** Painel do dono do sistema: restaurantes clientes, mensalidade e bloqueio. */
export function PainelPlataforma({ inicial, hoje, vencimentoPadrao }: Props) {
  const [lista, setLista] = useState(inicial);
  const [senha, setSenha] = useState<{ email: string; senha: string } | null>(null);
  const [aviso, avisar] = useAviso();

  async function aplicar(acao: Promise<Resultado<RestaurantePlataforma[]>>, sucesso: string) {
    const r = await acao;
    if (!r.ok) return avisar(r.erro);
    setLista(r.dados);
    avisar(sucesso);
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
      <header className="sticky top-0 z-10 flex items-center gap-2 bg-fundo/95 px-4 py-3 backdrop-blur">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs font-semibold tracking-wide text-texto-suave uppercase">Plataforma</span>
          <h1 className="truncate text-xl font-extrabold tracking-tight">Restaurantes ({lista.length})</h1>
        </div>
        <button type="button" onClick={() => sairDaEquipe()} className="h-10 rounded-controle px-2 text-sm font-semibold text-texto-suave">Sair</button>
      </header>
      <main className="mx-auto flex max-w-xl flex-col gap-8 px-4 pt-3 pb-16">
        <ul className="flex flex-col gap-3">
          {lista.map((r) => (
            <CartaoRestaurante key={r.slug} restaurante={r} hoje={hoje}
              onPagar={() => aplicar(registrarPagamento(r.slug, 1), "Pagamento registrado.")}
              onBloquear={(b) => aplicar(definirBloqueio(r.slug, b), b ? "Restaurante bloqueado." : "Restaurante desbloqueado.")} />
          ))}
        </ul>
        {senha && (
          <div role="status" className={`${cartao} flex flex-col gap-1 ring-2 ring-destaque`}>
            <p className="font-bold">Conta criada para {senha.email}</p>
            <p className="text-sm text-texto-suave">Senha provisória do administrador (ela não aparece de novo):</p>
            <p className="font-mono text-2xl font-bold tracking-wider select-all">{senha.senha}</p>
          </div>
        )}
        <NovoRestaurante vencimentoPadrao={vencimentoPadrao} onCriar={criar} />
      </main>
      <Aviso mensagem={aviso} />
    </div>
  );
}
