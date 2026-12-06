"use client";

import { useState } from "react";
import { filtrarProdutos } from "@/domain/filtro";
import type { Produto } from "@/domain/tipos";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { CabecalhoMesa } from "../ui/cabecalho-mesa";
import { CampoBusca } from "../ui/campo-busca";
import { temaPorId } from "@/themes";
import type { EstiloCardapio } from "@/themes/tema";
import { CardProduto, containerCartoes } from "../ui/card-produto";
import { ChipsCategorias } from "../ui/chips-categorias";

const MANCHETE: Record<EstiloCardapio["cartao"], string> = {
  grade: "text-[28px] font-extrabold tracking-tight",
  lista: "text-[30px] font-medium tracking-tight",
  vitrine: "text-[44px] font-medium leading-none",
};

interface Props {
  cardapio: Cardapio;
  cliente: string;
  onAbrirProduto: (p: Produto) => void;
  onAdicionarRapido: (p: Produto) => void;
  onChamarGarcom: () => void;
}

export function CardapioMesa({ cardapio, cliente, onAbrirProduto, onAdicionarRapido, onChamarGarcom }: Props) {
  const { categorias, produtos, restaurante, mesa } = cardapio;
  const [categoria, setCategoria] = useState(categorias[0]?.id ?? "");
  const [busca, setBusca] = useState("");
  const lista = filtrarProdutos(produtos, { categoriaId: categoria, busca });
  const { estilo } = temaPorId(restaurante.tema);
  const [linha1, linha2] = estilo.manchete;
  const titulo = busca.trim() ? "Resultados" : categorias.find((c) => c.id === categoria)?.nome;

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-5 pt-5 pb-32">
      <CabecalhoMesa restaurante={restaurante.nome} logoUrl={restaurante.logoUrl} mesa={mesa} cliente={cliente} onChamarGarcom={onChamarGarcom} />
      <h1 className={`mt-1 font-titulo leading-tight ${MANCHETE[estilo.cartao]}`}>
        {linha1.replace("{nome}", cliente)}<br /><span className={estilo.cartao === "grade" ? "" : "text-destaque"}>{linha2}</span>
      </h1>
      <CampoBusca valor={busca} onMudar={setBusca} placeholder="Hambúrguer, suco, sobremesa…" />
      <ChipsCategorias variante={estilo.chips} categorias={categorias} ativa={categoria} onSelecionar={(id) => { setCategoria(id); setBusca(""); }} />
      <section className="mt-2" aria-live="polite">
        <div className="mb-3.5 flex items-baseline justify-between">
          <h2 className="font-titulo text-[21px] font-bold tracking-tight">{titulo}</h2>
          <span className="text-[13px] text-texto-suave">{lista.length} opções</span>
        </div>
        {lista.length === 0 && <p className="py-10 text-center text-texto-suave">Nada encontrado.</p>}
        <div className={containerCartoes[estilo.cartao]}>
          {lista.map((p) => (
            <CardProduto key={p.id} variante={estilo.cartao} nome={p.nome} descricao={p.descricao} precoCentavos={p.precoCentavos} fotoUrl={p.fotoUrl}
              onAbrir={() => onAbrirProduto(p)}
              onAdicionar={() => (p.adicionais?.length ? onAbrirProduto(p) : onAdicionarRapido(p))} />
          ))}
        </div>
      </section>
    </main>
  );
}
