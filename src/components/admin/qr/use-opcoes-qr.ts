"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { normalizarOpcoesQr, type OpcoesQr } from "@/domain/qr";

const chave = (slug: string) => `cardapio:qr:${slug}`;
const ouvintes = new Set<() => void>();
const assinar = (f: () => void) => (ouvintes.add(f), () => void ouvintes.delete(f));

/** Opções de aparência do QR, salvas neste navegador (uma vez por restaurante). */
export function useOpcoesQr(slug: string): [OpcoesQr, (o: OpcoesQr) => void] {
  const bruto = useSyncExternalStore(assinar, () => localStorage.getItem(chave(slug)) ?? "", () => "");
  const opcoes = useMemo(() => {
    try { return normalizarOpcoesQr(bruto ? JSON.parse(bruto) : undefined); } catch { return normalizarOpcoesQr(undefined); }
  }, [bruto]);
  const salvar = useCallback((o: OpcoesQr) => {
    localStorage.setItem(chave(slug), JSON.stringify(o));
    ouvintes.forEach((f) => f());
  }, [slug]);
  return [opcoes, salvar];
}
