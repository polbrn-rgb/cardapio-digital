"use client";

import { useEffect, useRef } from "react";
import type { Categoria } from "@/domain/tipos";
import { useTextos } from "@/i18n";
import type { EstiloCardapio } from "@/themes/tema";

// Faixa fixa na cor da marca: aba ativa em branco (cor do texto sobre a marca), as outras sobre a marca.
const ESTILOS = {
  pilula: { nav: "gap-2", base: "rounded-controle border-2 border-transparent px-4", ativo: "bg-sobre-destaque font-bold text-destaque", inativo: "border-sobre-destaque/40 text-sobre-destaque" },
  sublinhado: { nav: "gap-6", base: "border-b-2 px-0", ativo: "border-sobre-destaque font-bold text-sobre-destaque", inativo: "border-transparent text-sobre-destaque" },
  contorno: { nav: "gap-2", base: "rounded-full border px-[18px]", ativo: "border-sobre-destaque bg-sobre-destaque font-bold text-destaque", inativo: "border-sobre-destaque/40 text-sobre-destaque" },
} satisfies Record<EstiloCardapio["chips"], Record<string, string>>;

interface Props {
  categorias: Categoria[];
  ativa: string;
  onSelecionar: (id: string) => void;
  variante?: EstiloCardapio["chips"];
}

export function ChipsCategorias({ categorias, ativa, onSelecionar, variante = "pilula" }: Props) {
  const e = ESTILOS[variante];
  const t = useTextos();
  const nav = useRef<HTMLElement>(null);

  // Só rola a barra de abas (nunca a página): centraliza a aba ativa para ela não sumir da tela.
  useEffect(() => {
    const barra = nav.current;
    const aba = barra?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!barra || !aba) return;
    const reduzir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const left = aba.offsetLeft - (barra.clientWidth - aba.offsetWidth) / 2;
    barra.scrollTo?.({ left, behavior: reduzir ? "auto" : "smooth" });
  }, [ativa]);

  return (
    <nav ref={nav} aria-label={t.categorias} className={`sticky top-0 z-10 -mx-5 flex overflow-x-auto bg-destaque px-5 py-2 lg:rounded-card [scrollbar-width:none] ${e.nav}`}>
      {categorias.map((c) => {
        const selecionada = c.id === ativa;
        return (
          <button key={c.id} type="button" aria-pressed={selecionada} onClick={() => onSelecionar(c.id)}
            className={`min-h-11 shrink-0 text-sm transition-colors ${e.base} ${selecionada ? e.ativo : `font-semibold ${e.inativo}`}`}>
            {c.nome}
          </button>
        );
      })}
    </nav>
  );
}
