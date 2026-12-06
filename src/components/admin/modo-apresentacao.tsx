"use client";

import { useEffect } from "react";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { LISTA_TEMAS } from "@/themes";
import { CardapioMesa } from "../mesa/cardapio-mesa";
import { ComTema } from "../ui/com-tema";

interface Props {
  cardapio: (temaId: Cardapio["restaurante"]["tema"]) => Cardapio;
  cor?: string;
  indice: number;
  emUso: string;
  onTrocar: (indice: number) => void;
  onUsar: (temaId: Cardapio["restaurante"]["tema"]) => void;
  onFechar: () => void;
}

const nada = () => {};

/** Tela cheia para mostrar ao dono do restaurante como o cardápio dele fica em cada layout. */
export function ModoApresentacao({ cardapio, cor, indice, emUso, onTrocar, onUsar, onFechar }: Props) {
  const tema = LISTA_TEMAS[indice];
  const ir = (passo: number) => onTrocar((indice + passo + LISTA_TEMAS.length) % LISTA_TEMAS.length);

  useEffect(() => {
    const teclas = (e: KeyboardEvent) => (e.key === "Escape" ? onFechar() : e.key === "ArrowRight" ? ir(1) : e.key === "ArrowLeft" ? ir(-1) : null);
    document.addEventListener("keydown", teclas);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", teclas); document.body.style.overflow = ""; };
  });

  const botao = "flex size-11 items-center justify-center rounded-full bg-black/70 text-lg font-bold text-white backdrop-blur";
  return (
    <div role="dialog" aria-modal="true" aria-label={`Apresentação do layout ${tema.nome}`} className="fixed inset-0 z-40">
      <ComTema key={tema.id} tema={tema} cor={cor} className="h-full animate-[aparecer_200ms_ease-out] overflow-y-auto">
        <CardapioMesa cardapio={cardapio(tema.id)} cliente="Ana" onAbrirProduto={nada} onAdicionarRapido={nada} onChamarGarcom={nada} />
      </ComTema>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 flex flex-col gap-2 p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto flex items-center gap-2">
          <button type="button" aria-label="Layout anterior" onClick={() => ir(-1)} className={botao}>‹</button>
          <p className="flex-1 rounded-full bg-black/70 py-3 text-center text-sm font-bold text-white backdrop-blur">
            {tema.nome} · {indice + 1}/{LISTA_TEMAS.length}
          </p>
          <button type="button" aria-label="Próximo layout" onClick={() => ir(1)} className={botao}>›</button>
          <button type="button" aria-label="Fechar apresentação" onClick={onFechar} className={botao}>×</button>
        </div>
        <button type="button" disabled={emUso === tema.id} onClick={() => onUsar(tema.id)}
          className="pointer-events-auto h-14 rounded-[18px] bg-white font-bold text-black shadow-lg disabled:opacity-80">
          {emUso === tema.id ? "Este é o layout em uso" : `Usar o layout ${tema.nome}`}
        </button>
      </div>
    </div>
  );
}
