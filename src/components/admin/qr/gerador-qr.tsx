"use client";

import { useHidratado } from "../../ui/use-hidratado";
import { BotaoImprimir } from "../botao-imprimir";
import { CartaoQr, type DadosCartao } from "./cartao-qr";
import { baixarPng } from "./png-qr";
import { PainelOpcoes } from "./painel-opcoes";
import { useOpcoesQr } from "./use-opcoes-qr";

interface Props {
  slug: string;
  nome: string;
  logoUrl?: string;
  mesas: { numero: number; url: string }[];
}

/**
 * Define o tamanho do papel na impressão: A6 (uma mesa por folha) ou A4 (vários por folha).
 * A6 tem margem de 8 mm: impressoras comuns não imprimem rente à borda e cortavam o topo do cartão.
 */
const PAPEL = {
  a6: "@page { size: 100mm 150mm; margin: 8mm }",
  mesa: "@page { size: A4; margin: 10mm }",
};

export function GeradorQr({ slug, nome, logoUrl, mesas }: Props) {
  const [opcoes, salvar] = useOpcoesQr(slug);
  const a6 = opcoes.tamanho === "a6";
  const hidratado = useHidratado();
  const dados = (m: Props["mesas"][number]): DadosCartao => ({ ...m, nome, logoUrl });
  // As escolhas salvas só existem no navegador: espera a página ficar pronta para não piscar com o padrão.
  if (!hidratado) return <main className="mx-auto max-w-6xl px-5 py-6"><h1 className="text-xl font-extrabold">QR Codes · {mesas.length} mesas</h1></main>;
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-6 lg:px-10 print:p-0">
      <style>{PAPEL[opcoes.tamanho]}</style>
      <header className="flex items-center justify-between gap-3 print:hidden">
        <h1 className="text-xl font-extrabold">QR Codes · {mesas.length} mesas</h1>
        <BotaoImprimir />
      </header>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start print:block">
        <div className="lg:sticky lg:top-6 lg:w-80 lg:shrink-0 print:hidden">
          <PainelOpcoes opcoes={opcoes} temLogo={!!logoUrl} onMudar={salvar} />
          <p className="mt-3 text-sm text-texto-suave">
            Para salvar em PDF, toque em Imprimir e escolha “Salvar como PDF”.{a6 ? " O papel já sai no tamanho A6." : ""}
          </p>
        </div>
        <ul className={`grid flex-1 gap-4 print:gap-0 ${a6 ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 print:block" : "grid-cols-2 sm:grid-cols-3 print:grid-cols-3"}`}>
          {mesas.map((m) => <CartaoQr key={m.numero} {...dados(m)} opcoes={opcoes} onBaixar={() => baixarPng(dados(m), opcoes)} />)}
        </ul>
      </div>
    </main>
  );
}
