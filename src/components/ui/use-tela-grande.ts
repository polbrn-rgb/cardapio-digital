import { useSyncExternalStore } from "react";

/** Largura a partir da qual as telas da equipe usam o layout de computador (igual ao `lg` do Tailwind). */
export const LARGURA_COMPUTADOR = 1024;
const consulta = `(min-width: ${LARGURA_COMPUTADOR}px)`;

function assinar(aoMudar: () => void) {
  const m = window.matchMedia?.(consulta);
  m?.addEventListener("change", aoMudar);
  return () => m?.removeEventListener("change", aoMudar);
}

/** true em tela de computador ou tablet deitado. No servidor e antes de a página ficar pronta, false (layout do celular). */
export function useTelaGrande(): boolean {
  return useSyncExternalStore(assinar, () => window.matchMedia?.(consulta).matches ?? false, () => false);
}
