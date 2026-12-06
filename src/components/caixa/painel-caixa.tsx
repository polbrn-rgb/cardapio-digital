"use client";

import { useCallback, useState } from "react";
import { fecharCaixa, type Fechamento, type Pagamento } from "@/domain/caixa";
import { resumirConta } from "@/domain/conta";
import { cupomConferencia, cupomFechamento } from "@/domain/cupons";
import type { CaixaMesa, MesaAberta } from "@/lib/repositorio/tipos";
import { fecharMesa, listarMesas, pagamentosDeHoje, registrarPagamento, verCaixaDaMesa } from "@/app/r/[slug]/acoes-equipe";
import { sairDaEquipe } from "@/app/equipe/acoes";
import { useAoVivo } from "../cozinha/use-ao-vivo";
import { LinhaMesa } from "../garcom/cartoes";
import { ConfigImpressora } from "../impressora/config-impressora";
import { useImpressora } from "../impressora/use-impressora";
import { Aviso } from "../ui/aviso";
import { CarregandoLista } from "../ui/carregando-lista";
import { Folha } from "../ui/folha";
import { useAviso } from "../ui/use-aviso";
import { ContaCaixa } from "./conta-caixa";
import { ErroCaixa, ResumoFechamento } from "./fechamento";

type Aberta = { tipo: "mesa"; mesa: MesaAberta; caixa: CaixaMesa | null; erro?: string } | { tipo: "dia"; dia?: string; fechamento?: Fechamento; erro?: string } | { tipo: "impressora" } | null;
const botaoTopo = "h-11 touch-manipulation rounded-controle px-3 text-sm font-semibold";

export function PainelCaixa({ slug, restaurante, inicial }: { slug: string; restaurante: string; inicial: MesaAberta[] }) {
  const [mesas, setMesas] = useState(inicial);
  const [aberta, setAberta] = useState<Aberta>(null);
  const [aviso, avisar] = useAviso(5000);
  const impressora = useImpressora("caixa");

  const atualizar = useCallback(async () => {
    const r = await listarMesas(slug);
    if (r.ok) setMesas(r.dados);
  }, [slug]);
  useAoVivo(atualizar);
  const fechar = useCallback(() => setAberta(null), []);

  async function abrirMesa(mesa: MesaAberta) {
    setAberta({ tipo: "mesa", mesa, caixa: null });
    const r = await verCaixaDaMesa(mesa.tabId);
    const novo = r.ok ? { caixa: r.dados } : { erro: r.erro };
    setAberta((a) => (a?.tipo === "mesa" && a.mesa.tabId === mesa.tabId ? { ...a, ...novo } : a));
  }
  // abre na hora e carrega dentro da gaveta (antes, a tela ficava parada esperando o servidor)
  async function abrirDia() {
    setAberta({ tipo: "dia" });
    const r = await pagamentosDeHoje(slug);
    const dia = r.ok ? { dia: r.dados.dia, fechamento: fecharCaixa(r.dados.pagamentos) } : { erro: r.erro };
    setAberta((a) => (a?.tipo === "dia" ? { tipo: "dia", ...dia } : a));
  }
  async function imprimir(linhas: Parameters<typeof impressora.imprimir>[0]) {
    const erro = await impressora.imprimir(linhas);
    if (erro) avisar(erro);
  }
  const conferencia = (mesa: MesaAberta, caixa: CaixaMesa) => cupomConferencia({
    restaurante, mesa: mesa.mesa, quando: new Date().toISOString(), taxaServico: caixa.conta.taxaServico,
    resumo: resumirConta(caixa.conta.itens, caixa.conta.taxaServico), pagamentos: caixa.pagamentos,
  });

  async function pagar(mesa: MesaAberta, p: Pagamento) {
    const r = await registrarPagamento(mesa.tabId, p);
    if (!r.ok) return avisar(r.erro);
    avisar(p.troco ? "Pagamento recebido. Entregue o troco." : "Pagamento recebido.");
    if (p.forma === "dinheiro") await impressora.abrirGaveta();
    await abrirMesa(mesa);
  }
  async function fecharConta(mesa: MesaAberta, caixa: CaixaMesa) {
    const r = await fecharMesa(mesa.tabId);
    if (!r.ok) return avisar(r.erro);
    if (impressora.config.automatico) await imprimir(conferencia(mesa, caixa));
    fechar();
    avisar(`Mesa ${mesa.mesa} fechada.`);
    await atualizar();
  }

  const titulo = aberta?.tipo === "mesa" ? `Mesa ${aberta.mesa.mesa}` : aberta?.tipo === "dia" ? "Fechamento de hoje" : "Impressora do caixa";
  return (
    <div className="min-h-dvh bg-superficie">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-1 bg-fundo/95 px-4 py-3 backdrop-blur">
        <h1 className="flex-1 text-xl font-extrabold tracking-tight">Caixa</h1>
        <button type="button" onClick={abrirDia} className={botaoTopo}>Fechamento</button>
        <button type="button" onClick={() => setAberta({ tipo: "impressora" })} className={botaoTopo}>Impressora</button>
        <button type="button" onClick={() => sairDaEquipe()} className={`${botaoTopo} text-texto-suave`}>Sair</button>
      </header>
      <main inert={aberta !== null} className="mx-auto flex max-w-xl flex-col gap-3 px-4 pt-4 pb-10">
        <h2 className="text-lg font-extrabold">Mesas abertas <span className="rounded-full bg-fundo px-2 text-sm tabular-nums">{mesas.length}</span></h2>
        {mesas.length === 0 && <p className="text-sm text-texto-suave">Nenhuma mesa aberta.</p>}
        {mesas.map((m) => <LinhaMesa key={m.tabId} mesa={m} onAbrir={() => abrirMesa(m)} />)}
      </main>
      <Folha aberta={aberta !== null} titulo={titulo} onFechar={fechar}>
        {aberta?.tipo === "mesa" && !aberta.caixa && !aberta.erro && <CarregandoLista rotulo="Carregando conta" />}
        {aberta?.tipo === "mesa" && aberta.erro && <ErroCaixa mensagem={aberta.erro} onTentar={() => abrirMesa(aberta.mesa)} />}
        {aberta?.tipo === "mesa" && aberta.caixa && (
          <ContaCaixa caixa={aberta.caixa} onPagar={(p) => pagar(aberta.mesa, p)}
            onImprimir={() => imprimir(conferencia(aberta.mesa, aberta.caixa!))} onFechar={() => fecharConta(aberta.mesa, aberta.caixa!)} />
        )}
        {aberta?.tipo === "dia" && !aberta.fechamento && !aberta.erro && <CarregandoLista rotulo="Carregando fechamento" />}
        {aberta?.tipo === "dia" && aberta.erro && <ErroCaixa mensagem={aberta.erro} onTentar={abrirDia} />}
        {aberta?.tipo === "dia" && aberta.fechamento && (
          <ResumoFechamento fechamento={aberta.fechamento} onImprimir={() => imprimir(cupomFechamento(restaurante, aberta.dia!, aberta.fechamento!))} />
        )}
        {aberta?.tipo === "impressora" && (
          <ConfigImpressora uso="caixa" config={impressora.config} onMudar={impressora.mudar} onImprimir={impressora.imprimir} />
        )}
      </Folha>
      <Aviso mensagem={aviso} />
    </div>
  );
}
