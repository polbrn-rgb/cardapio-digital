"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cupomComanda } from "@/domain/cupons";
import { idsNovos, ordenarPedidos, paraImprimir } from "@/domain/painel";
import type { Painel, PedidoPainel } from "@/lib/repositorio/tipos";
import { atenderAlerta, atualizarPainel, concluirPedido, confirmarMesa } from "@/app/r/[slug]/acoes-equipe";
import { sairDaEquipe } from "@/app/equipe/acoes";
import { ConfigImpressora } from "../impressora/config-impressora";
import { useImpressora } from "../impressora/use-impressora";
import { Aviso } from "../ui/aviso";
import { Folha } from "../ui/folha";
import { useAviso } from "../ui/use-aviso";
import { CartaoPedido } from "./cartao-pedido";
import { FaixaAlertas } from "./faixa-alertas";
import { liberarSom, tocarPedidoNovo } from "./som";
import { useAoVivo } from "./use-ao-vivo";
import { faixaTopo, sobreFaixa } from "../ui/estilo-app";

export function PainelCozinha({ slug, inicial }: { slug: string; inicial: Painel }) {
  const [painel, setPainel] = useState(inicial);
  const [agora, setAgora] = useState(() => new Date());
  const [som, setSom] = useState(false);
  const vistos = useRef(inicial.pedidos.map((p) => p.id));
  const somLigado = useRef(false);
  const [configurando, setConfigurando] = useState(false);
  const impressora = useImpressora("cozinha");
  const { imprimir, atual } = impressora;
  const [aviso, avisar] = useAviso(5000);
  // ao abrir a tela, o que já estava na fila conta como impresso (não sai tudo de novo)
  const impressos = useRef(new Set(inicial.pedidos.filter((p) => p.status === "realizado").map((p) => p.id)));
  const imprimirComanda = useCallback(async (p: PedidoPainel) => {
    const erro = await imprimir(cupomComanda(p));
    if (erro) avisar(erro);
  }, [imprimir, avisar]);

  const atualizar = useCallback(async () => {
    const r = await atualizarPainel(slug);
    if (!r.ok) return;
    if (idsNovos(vistos.current, r.dados.pedidos).length && somLigado.current) tocarPedidoNovo();
    vistos.current = r.dados.pedidos.map((p) => p.id);
    const novos = paraImprimir(impressos.current, r.dados.pedidos);
    novos.forEach((p) => impressos.current.add(p.id));
    if (atual().automatico) for (const p of novos) await imprimirComanda(p);
    setPainel(r.dados);
    setAgora(new Date());
  }, [slug, atual, imprimirComanda]);

  useAoVivo(atualizar);
  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 30_000);
    return () => clearInterval(relogio);
  }, []);

  const executar = (acao: Promise<unknown>) => acao.then(atualizar);
  const ligarSom = () => {
    liberarSom();
    somLigado.current = !som;
    setSom(!som);
  };
  const fecharConfig = useCallback(() => setConfigurando(false), []);
  const pedidos = ordenarPedidos(painel.pedidos);

  return (
    <div className="flex min-h-dvh flex-col bg-superficie">
      <header className={faixaTopo}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
          <h1 className="text-xl font-extrabold tracking-tight">Cozinha</h1>
          <span className={`rounded-full ${sobreFaixa} px-2.5 py-1 text-sm font-bold tabular-nums`}>{pedidos.length} pedidos</span>
          <span className="flex-1" />
          <div className="flex flex-wrap items-center gap-1">
            <button type="button" onClick={ligarSom} aria-pressed={som}
              className={`h-10 rounded-controle px-3 text-sm font-bold ${som ? "bg-superficie" : "bg-destaque text-sobre-destaque"}`}>
              {som ? "Som ligado" : "Ativar som"}
            </button>
            <button type="button" onClick={() => setConfigurando(true)} className="h-10 touch-manipulation rounded-controle px-3 text-sm font-semibold">Impressora</button>
            <Link href={`/r/${slug}/garcom`} className="flex h-10 items-center rounded-controle px-3 text-sm font-semibold">Garçom</Link>
            <button type="button" onClick={() => sairDaEquipe()} className="h-10 rounded-controle px-3 text-sm font-semibold text-texto-suave">Sair</button>
          </div>
        </div>
        <FaixaAlertas alertas={painel.alertas} agora={agora} onAtender={(id) => executar(atenderAlerta(id))} />
      </header>
      <main inert={configurando} className="grid flex-1 content-start items-start gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {pedidos.length === 0 && <p className="col-span-full py-20 text-center text-texto-suave">Nenhum pedido no momento.</p>}
        {pedidos.map((p) => (
          <CartaoPedido key={p.id} pedido={p} agora={agora}
            onConfirmar={() => executar(confirmarMesa(p.tabId))} onConcluir={() => executar(concluirPedido(p.id))}
            onImprimir={() => imprimirComanda(p)} />
        ))}
      </main>
      <Folha aberta={configurando} titulo="Impressora da cozinha" onFechar={fecharConfig}>
        <ConfigImpressora uso="cozinha" config={impressora.config} onMudar={impressora.mudar} onImprimir={impressora.imprimir} />
      </Folha>
      <Aviso mensagem={aviso} />
    </div>
  );
}
