"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { avisosDoGarcom, idsNovos, pendentesPorMesa } from "@/domain/painel";
import type { ContaMesa, MesaAberta, Painel } from "@/lib/repositorio/tipos";
import { atenderAlerta, atualizarPainel, confirmarMesa, entregarPedido, fecharMesa, listarMesas, verContaDaMesa } from "@/app/r/[slug]/acoes-equipe";
import { sairDaEquipe } from "@/app/equipe/acoes";
import { alertar, liberarSomNoPrimeiroToque } from "../cozinha/som";
import { useAoVivo } from "../cozinha/use-ao-vivo";
import { useTelaLigada } from "../ui/use-tela-ligada";
import { CarregandoLista } from "../ui/carregando-lista";
import { Folha } from "../ui/folha";
import { CartaoChamado, CartaoConfirmar, CartaoPronto, LinhaMesa } from "./cartoes";
import { ContaGarcom } from "./conta-garcom";
import { botaoFaixa, faixaTopo } from "../ui/estilo-app";

interface Dados { painel: Painel; mesas: MesaAberta[] }
type ContaAberta = { tabId: string; mesa: number; conta: ContaMesa | null } | null;

function Secao({ titulo, total, vazio, children }: { titulo: string; total: number; vazio: string; children: ReactNode }) {
  return (
    <section aria-label={titulo} className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        {titulo}<span className="rounded-full bg-superficie px-2 text-sm tabular-nums">{total}</span>
      </h2>
      {total === 0 ? <p className="text-sm text-texto-suave">{vazio}</p> : children}
    </section>
  );
}

export function PainelGarcom({ slug, inicial }: { slug: string; inicial: Dados }) {
  const [dados, setDados] = useState(inicial);
  const [agora, setAgora] = useState(() => new Date());
  const [aberta, setAberta] = useState<ContaAberta>(null);
  // chamados, pedidos prontos e mesas novas já vistos: vibra e toca quando chega algo novo
  const vistos = useRef(avisosDoGarcom(inicial.painel).map((a) => a.id));

  const atualizar = useCallback(async () => {
    const [p, m] = await Promise.all([atualizarPainel(slug), listarMesas(slug)]);
    if (!p.ok || !m.ok) return;
    const avisos = avisosDoGarcom(p.dados);
    if (idsNovos(vistos.current, avisos).length) alertar();
    vistos.current = avisos.map((a) => a.id);
    setDados({ painel: p.dados, mesas: m.dados });
    setAgora(new Date());
  }, [slug]);

  useAoVivo(atualizar);
  useTelaLigada();
  useEffect(() => liberarSomNoPrimeiroToque(), []);
  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 30_000);
    return () => clearInterval(relogio);
  }, []);

  const executar = (acao: Promise<unknown>) => acao.then(atualizar);
  const fecharFolha = useCallback(() => setAberta(null), []);
  async function abrirConta(m: MesaAberta) {
    setAberta({ tabId: m.tabId, mesa: m.mesa, conta: null });
    const r = await verContaDaMesa(m.tabId);
    // só preenche se a mesma mesa ainda estiver aberta na gaveta
    setAberta((atual) => (atual?.tabId === m.tabId && r.ok ? { ...atual, conta: r.dados } : atual));
  }
  const pendentes = pendentesPorMesa(dados.painel.pedidos);

  return (
    <div className="min-h-dvh bg-fundo">
      <header className={`${faixaTopo} flex items-center gap-2 px-4 py-3`}>
        <h1 className="flex-1 text-xl font-extrabold tracking-tight">Garçom</h1>
        <Link href={`/r/${slug}/cozinha`} className={botaoFaixa}>Cozinha</Link>
        <button type="button" onClick={() => sairDaEquipe()} className={`${botaoFaixa} text-texto-suave`}>Sair</button>
      </header>
      <main inert={aberta !== null} className="mx-auto flex max-w-xl flex-col gap-7 px-4 pt-4 pb-10 lg:grid lg:max-w-7xl lg:grid-cols-4 lg:items-start lg:gap-8 lg:px-6">
        <Secao titulo="Chamados" total={dados.painel.alertas.length} vazio="Nenhuma mesa chamando.">
          {dados.painel.alertas.map((a) => (
            <CartaoChamado key={a.id} alerta={a} agora={agora} onAtender={() => executar(atenderAlerta(a.id))} />
          ))}
        </Secao>
        <Secao titulo="Prontos para servir" total={dados.painel.prontos.length} vazio="Nenhum pedido pronto esperando.">
          {dados.painel.prontos.map((p) => (
            <CartaoPronto key={p.id} pronto={p} agora={agora} onEntregar={() => executar(entregarPedido(p.id))} />
          ))}
        </Secao>
        <Secao titulo="Para confirmar" total={pendentes.length} vazio="Nenhuma mesa nova esperando.">
          {pendentes.map((p) => <CartaoConfirmar key={p.tabId} pendente={p} onConfirmar={() => executar(confirmarMesa(p.tabId))} />)}
        </Secao>
        <Secao titulo="Mesas abertas" total={dados.mesas.length} vazio="Nenhuma mesa aberta.">
          {dados.mesas.map((m) => <LinhaMesa key={m.tabId} mesa={m} onAbrir={() => abrirConta(m)} />)}
        </Secao>
      </main>
      <Folha aberta={aberta !== null} titulo={aberta ? `Conta da mesa ${aberta.mesa}` : ""} onFechar={fecharFolha}>
        {aberta && !aberta.conta && <CarregandoLista rotulo="Carregando conta" />}
        {aberta?.conta && <ContaGarcom conta={aberta.conta} onFechar={() => { fecharFolha(); executar(fecharMesa(aberta.tabId)); }} />}
      </Folha>
    </div>
  );
}
