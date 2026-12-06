"use client";

import { useState } from "react";
import { filtrarProdutos } from "@/domain/filtro";
import type { Produto } from "@/domain/tipos";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { CabecalhoMesa } from "../ui/cabecalho-mesa";
import { CampoBusca } from "../ui/campo-busca";
import { CardProduto } from "../ui/card-produto";
import { ChipsCategorias } from "../ui/chips-categorias";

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
  const titulo = busca.trim() ? "Resultados" : categorias.find((c) => c.id === categoria)?.nome;

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-5 pt-5 pb-32">
      <CabecalhoMesa restaurante={restaurante.nome} logoUrl={restaurante.logoUrl} mesa={mesa} cliente={cliente} onChamarGarcom={onChamarGarcom} />
      <h1 className="mt-1 text-[28px] leading-tight font-extrabold tracking-tight">Peça direto<br />da sua mesa.</h1>
      <CampoBusca valor={busca} onMudar={setBusca} placeholder="Hambúrguer, suco, sobremesa…" />
      <ChipsCategorias categorias={categorias} ativa={categoria} onSelecionar={(id) => { setCategoria(id); setBusca(""); }} />
      <section className="mt-2" aria-live="polite">
        <div className="mb-3.5 flex items-baseline justify-between">
          <h2 className="text-[19px] font-extrabold tracking-tight">{titulo}</h2>
          <span className="text-[13px] text-texto-suave">{lista.length} opções</span>
        </div>
        {lista.length === 0 && <p className="py-10 text-center text-texto-suave">Nada encontrado.</p>}
        <div className="grid grid-cols-2 gap-3.5">
          {lista.map((p) => (
            <CardProduto key={p.id} nome={p.nome} precoCentavos={p.precoCentavos} fotoUrl={p.fotoUrl}
              onAbrir={() => onAbrirProduto(p)}
              onAdicionar={() => (p.adicionais?.length ? onAbrirProduto(p) : onAdicionarRapido(p))} />
          ))}
        </div>
      </section>
    </main>
  );
}
