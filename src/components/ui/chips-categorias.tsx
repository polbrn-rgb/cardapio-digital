"use client";

import type { Categoria } from "@/domain/tipos";
import { useTextos } from "@/i18n";
import type { EstiloCardapio } from "@/themes/tema";

const ESTILOS = {
  pilula: { nav: "gap-2", base: "rounded-controle px-4", ativo: "bg-escuro font-bold text-sobre-escuro", inativo: "bg-superficie text-texto" },
  sublinhado: { nav: "gap-6 border-b border-linha", base: "border-b-2 px-0", ativo: "border-destaque font-semibold", inativo: "border-transparent text-texto-suave" },
  contorno: { nav: "gap-2", base: "rounded-full border px-[18px]", ativo: "border-destaque bg-destaque font-bold text-sobre-destaque", inativo: "border-linha text-texto" },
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
  return (
    <nav aria-label={t.categorias} className={`sticky top-0 z-10 -mx-5 flex overflow-x-auto bg-fundo px-5 py-2 [scrollbar-width:none] ${e.nav}`}>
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
