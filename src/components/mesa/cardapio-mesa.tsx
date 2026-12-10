"use client";

import { useState, type ReactNode } from "react";
import { filtrarProdutos, secoesDoCardapio } from "@/domain/filtro";
import { abreFolhaAoAdicionar } from "@/domain/item";
import type { Produto } from "@/domain/tipos";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { CabecalhoMesa } from "../ui/cabecalho-mesa";
import { CampoBusca } from "../ui/campo-busca";
import { useTextos } from "@/i18n";
import { temaPorId } from "@/themes";
import type { EstiloCardapio } from "@/themes/tema";
import { CardProduto, containerCartoes } from "../ui/card-produto";
import { ChipsCategorias } from "../ui/chips-categorias";
import { idSecao, useCategoriaVisivel } from "./use-categoria-visivel";

const MANCHETE: Record<EstiloCardapio["cartao"], string> = {
  grade: "text-[28px] font-extrabold tracking-tight",
  lista: "text-[30px] font-medium tracking-tight",
  vitrine: "text-[44px] font-medium leading-none",
  compacto: "text-[24px] font-bold tracking-tight",
  cartoes: "text-[28px] font-extrabold tracking-tight",
};

interface Props {
  cardapio: Cardapio;
  cliente: string;
  onAbrirProduto: (p: Produto) => void;
  onAdicionarRapido: (p: Produto) => void;
  /** Fica no cabeçalho (ex.: seletor de idioma). */
  extra?: ReactNode;
}

export function CardapioMesa({ cardapio, cliente, onAbrirProduto, onAdicionarRapido, extra }: Props) {
  const t = useTextos();
  const { categorias, produtos, restaurante, mesa } = cardapio;
  const [busca, setBusca] = useState("");
  const buscando = busca.trim() !== "";
  const secoes = secoesDoCardapio(categorias, produtos);
  const abas = secoes.map((s) => s.categoria);
  const { ativa, ir } = useCategoriaVisivel(buscando ? [] : abas.map((c) => c.id));
  const resultados = filtrarProdutos(produtos, { categoriaId: "", busca });
  const { id, estilo } = temaPorId(restaurante.tema);
  const [linha1, linha2] = t.manchete[id];
  const selecionar = (id: string) => {
    if (!buscando) return ir(id);
    setBusca(""); // sai da busca e volta ao cardápio contínuo antes de rolar
    setTimeout(() => ir(id), 50);
  };
  const cartoes = (lista: Produto[]) => (
    <div className={containerCartoes[estilo.cartao]}>
      {lista.map((p) => (
        <CardProduto key={p.id} variante={estilo.cartao} nome={p.nome} descricao={p.descricao} precoCentavos={p.precoCentavos} fotoUrl={p.fotoUrl}
          onAbrir={() => onAbrirProduto(p)}
          onAdicionar={() => (abreFolhaAoAdicionar(p, restaurante.observacoes) ? onAbrirProduto(p) : onAdicionarRapido(p))} />
      ))}
    </div>
  );
  const cabecalhoSecao = (titulo: string | undefined, n: number) => (
    <div className="mb-3.5 flex items-baseline justify-between">
      <h2 className="font-titulo text-[21px] font-bold tracking-tight text-marca-texto">{titulo}</h2>
      <span className="text-[13px] text-texto-suave">{t.opcoes(n)}</span>
    </div>
  );

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-5 pt-5 pb-44 lg:max-w-6xl lg:gap-6 lg:px-10 lg:pt-8 lg:pb-40">
      <CabecalhoMesa restaurante={restaurante.nome} logoUrl={restaurante.logoUrl} mesa={mesa} cliente={cliente} extra={extra} />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <h1 className={`mt-1 font-titulo leading-tight ${MANCHETE[estilo.cartao]}`}>
          {linha1.replace("{nome}", cliente)}<br /><span className={estilo.cartao === "grade" ? "" : "text-marca-texto"}>{linha2}</span>
        </h1>
        <div className="lg:w-96"><CampoBusca valor={busca} onMudar={setBusca} placeholder={t.buscaExemplo} /></div>
      </div>
      <ChipsCategorias variante={estilo.chips} categorias={abas} ativa={buscando ? "" : ativa} onSelecionar={selecionar} />
      {buscando ? (
        <section className="mt-2" aria-live="polite">
          {cabecalhoSecao(t.resultados, resultados.length)}
          {resultados.length === 0 && <p className="py-10 text-center text-texto-suave">{t.nadaEncontrado}</p>}
          {cartoes(resultados)}
        </section>
      ) : (
        secoes.map(({ categoria, produtos: lista }) => (
          <section key={categoria.id} id={idSecao(categoria.id)} className="mt-2 scroll-mt-16" aria-label={categoria.nome}>
            {cabecalhoSecao(categoria.nome, lista.length)}
            {cartoes(lista)}
          </section>
        ))
      )}
    </main>
  );
}
