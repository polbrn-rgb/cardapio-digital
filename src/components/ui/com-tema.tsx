import type { CSSProperties, ReactNode } from "react";
import type { Tema } from "@/themes/tema";
import { varsDaMarca } from "@/themes/tema";

/** Aplica um layout (cores, fontes, cantos) e a cor da marca a tudo que estiver dentro. */
export function ComTema({ tema, cor, className = "", children }: { tema: Tema; cor?: string; className?: string; children: ReactNode }) {
  return (
    <div style={varsDaMarca(tema, cor) as CSSProperties} className={`bg-fundo font-sans text-texto ${className}`}>
      {children}
    </div>
  );
}
