"use client";

import { useCallback, useSyncExternalStore } from "react";
import { temNovidade, type FotoStatus } from "@/domain/status";

const EVENTO = "cardapio:status-visto";
const chave = (slug: string) => `cardapio:status-visto:${slug}`;

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
}

/** Lembra, neste celular, até qual foto do status o cliente já viu (para o anel da logo). */
export function useStatusVisto(slug: string, fotos: FotoStatus[]) {
  // no servidor, "nunca viu": o anel aparece forte e se ajusta depois de carregar
  const vistoAte = useSyncExternalStore(assinar, () => localStorage.getItem(chave(slug)), () => null);
  const marcarVisto = useCallback((criadoEm: string) => {
    const atual = localStorage.getItem(chave(slug));
    if (atual && atual >= criadoEm) return;
    localStorage.setItem(chave(slug), criadoEm);
    window.dispatchEvent(new Event(EVENTO));
  }, [slug]);
  return { novidade: temNovidade(fotos, vistoAte), marcarVisto };
}
