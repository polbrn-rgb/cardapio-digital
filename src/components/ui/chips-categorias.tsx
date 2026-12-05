import type { Categoria } from "@/domain/tipos";

interface Props {
  categorias: Categoria[];
  ativa: string;
  onSelecionar: (id: string) => void;
}

export function ChipsCategorias({ categorias, ativa, onSelecionar }: Props) {
  return (
    <nav aria-label="Categorias" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
      {categorias.map((c) => {
        const selecionada = c.id === ativa;
        return (
          <button key={c.id} type="button" aria-pressed={selecionada} onClick={() => onSelecionar(c.id)}
            className={`min-h-11 shrink-0 rounded-controle px-4 text-sm font-semibold transition-colors ${
              selecionada ? "bg-escuro font-bold text-sobre-escuro" : "bg-superficie text-texto"
            }`}>
            {c.nome}
          </button>
        );
      })}
    </nav>
  );
}
