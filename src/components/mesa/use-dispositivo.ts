"use client";

import { useSyncExternalStore } from "react";

const CHAVE = "cardapio:dispositivo";

function gerarId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
}

function lerDispositivo(): string {
  let id = localStorage.getItem(CHAVE);
  if (!id) {
    id = gerarId();
    localStorage.setItem(CHAVE, id);
  }
  return id;
}

/** Identificador fixo deste celular (fica salvo no navegador). Null durante a renderização no servidor. */
export function useDispositivo(): string | null {
  return useSyncExternalStore(() => () => {}, lerDispositivo, () => null);
}

export const chaveNome = (slug: string, mesa: number) => `cardapio:nome:${slug}:${mesa}`;
