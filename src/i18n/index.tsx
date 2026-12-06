"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { escolherIdioma, type Idioma } from "@/domain/idioma";
import { en } from "./en";
import { es } from "./es";
import { pt, type Textos } from "./pt";

export const TEXTOS: Record<Idioma, Textos> = { pt, en, es };
export const NOMES_IDIOMA: Record<Idioma, string> = { pt: "Português", en: "English", es: "Español" };
const CHAVE = "cardapio:idioma";
const EVENTO = "cardapio:idioma";

const Contexto = createContext<Textos>(pt);

/** Textos no idioma do cliente. Fora do cardápio do cliente (equipe, admin) é sempre português. */
export const useTextos = () => useContext(Contexto);

export function ProvedorIdioma({ idioma, children }: { idioma: Idioma; children: ReactNode }) {
  return <Contexto.Provider value={TEXTOS[idioma]}>{children}</Contexto.Provider>;
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
}

/** Idioma escolhido neste celular (ou o do aparelho). No servidor, português. */
export function useIdioma(oferecidos: Idioma[]): [Idioma, (i: Idioma) => void] {
  const idioma = useSyncExternalStore(
    assinar,
    () => escolherIdioma(localStorage.getItem(CHAVE), navigator.languages ?? [navigator.language], oferecidos),
    () => "pt" as const,
  );
  const trocar = (i: Idioma) => {
    localStorage.setItem(CHAVE, i);
    window.dispatchEvent(new Event(EVENTO));
  };
  return [idioma, trocar];
}
