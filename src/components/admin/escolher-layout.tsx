"use client";

import { useCallback, useState } from "react";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { salvarMarca } from "@/app/r/[slug]/admin/acoes";
import { LISTA_TEMAS } from "@/themes";
import type { TemaId } from "@/themes/tema";
import { CardapioMesa } from "../mesa/cardapio-mesa";
import { ComTema } from "../ui/com-tema";
import { botaoSecundario, cartao } from "./estilo";
import { ModoApresentacao } from "./modo-apresentacao";
import type { PropsAba } from "./tipos";

const nada = () => {};

/** Os 3 layouts com o cardápio real do restaurante, para escolher e apresentar. */
export function EscolherLayout({ slug, dados, aplicar }: PropsAba) {
  const [apresentando, setApresentando] = useState<number | null>(null);
  const { marca } = dados;
  const cardapio = useCallback((tema: TemaId): Cardapio => ({
    restaurante: { slug, nome: marca.nome, logoUrl: marca.logoUrl, corDestaque: marca.corDestaque, observacoes: true, tema, idiomas: ["pt"], assinatura: { pagoAte: null, bloqueado: false } },
    mesa: 1, categorias: dados.categorias, produtos: dados.produtos, status: dados.status,
  }), [slug, marca, dados.categorias, dados.produtos, dados.status]);
  const usar = (tema: TemaId) =>
    aplicar(salvarMarca(slug, { ...marca, tema }), `Layout ${LISTA_TEMAS.find((t) => t.id === tema)!.nome} aplicado.`);

  return (
    <section aria-label="Layout do cardápio" className="flex flex-col gap-3">
      <h2 className="text-lg font-extrabold">Layout do cardápio</h2>
      <button type="button" onClick={() => setApresentando(LISTA_TEMAS.findIndex((t) => t.id === marca.tema))}
        className="h-12 rounded-controle bg-escuro font-bold text-sobre-escuro">Apresentar layouts em tela cheia</button>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {LISTA_TEMAS.map((tema, i) => (
          <li key={tema.id} aria-label={`Layout ${tema.nome}`} className={`${cartao} flex w-[228px] shrink-0 snap-start flex-col gap-3 p-3 ${tema.id === marca.tema ? "ring-2 ring-destaque" : ""}`}>
            <button type="button" aria-label={`Ver ${tema.nome} em tela cheia`} onClick={() => setApresentando(i)}
              className="h-[340px] w-[204px] overflow-hidden rounded-card border border-superficie text-left">
              <div inert className="w-[408px] origin-top-left scale-50">
                <ComTema tema={tema} cor={marca.corDestaque} className="min-h-[680px]">
                  <CardapioMesa cardapio={cardapio(tema.id)} cliente="Ana" onAbrirProduto={nada} onAdicionarRapido={nada} />
                </ComTema>
              </div>
            </button>
            <div className="flex flex-col gap-0.5">
              <span className="font-bold">{tema.nome}</span>
              <span className="text-xs text-texto-suave">{tema.descricao}</span>
            </div>
            {tema.id === marca.tema
              ? <span className="flex h-11 items-center justify-center rounded-controle bg-superficie text-sm font-bold">Em uso</span>
              : <button type="button" onClick={() => usar(tema.id)} className={`${botaoSecundario} bg-destaque! font-bold text-sobre-destaque`}>Usar este</button>}
          </li>
        ))}
      </ul>
      {apresentando !== null && (
        <ModoApresentacao cardapio={cardapio} cor={marca.corDestaque} indice={apresentando} emUso={marca.tema}
          onTrocar={setApresentando} onFechar={() => setApresentando(null)} onUsar={(tema) => usar(tema)} />
      )}
    </section>
  );
}
