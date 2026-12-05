"use client";

import { useState } from "react";
import { adicionarItem, contarItens, totalCarrinho } from "@/domain/carrinho";
import { filtrarProdutos } from "@/domain/filtro";
import type { ItemCarrinho, Produto } from "@/domain/tipos";
import { BarraPedido } from "@/components/ui/barra-pedido";
import { CabecalhoMesa } from "@/components/ui/cabecalho-mesa";
import { CampoBusca } from "@/components/ui/campo-busca";
import { CardProduto } from "@/components/ui/card-produto";
import { ChipsCategorias } from "@/components/ui/chips-categorias";
import { categorias, produtos } from "./dados";

const paraItem = (p: Produto): ItemCarrinho => ({
  produtoId: p.id, nome: p.nome, precoCentavos: p.precoCentavos, qtd: 1, adicionais: [],
});

export function CardapioDemo() {
  const [categoria, setCategoria] = useState(categorias[0].id);
  const [busca, setBusca] = useState("");
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const lista = filtrarProdutos(produtos, { categoriaId: categoria, busca });
  const titulo = busca.trim() ? "Resultados" : categorias.find((c) => c.id === categoria)?.nome;
  const nada = () => {};

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-5 pt-5 pb-32">
      <CabecalhoMesa restaurante="Seu Restaurante" mesa={12} cliente="Ana" onChamarGarcom={nada} />
      <h1 className="mt-1 text-[28px] leading-tight font-extrabold tracking-tight">
        Peça direto<br />da sua mesa.
      </h1>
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
            <CardProduto key={p.id} nome={p.nome} precoCentavos={p.precoCentavos}
              fotoUrl={p.fotoUrl} onAdicionar={() => setCarrinho((c) => adicionarItem(c, paraItem(p)))} />
          ))}
        </div>
      </section>
      <BarraPedido quantidade={contarItens(carrinho)} totalCentavos={totalCarrinho(carrinho)}
        onVerPedido={nada} onVerConta={nada} />
    </main>
  );
}
