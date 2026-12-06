"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { LinhaCupom } from "@/domain/cupom";
import { abrirGaveta, CONFIG_PADRAO, imprimir, lerConfig, salvarConfig, type ConfigImpressora, type Uso } from "@/lib/impressora";

const ouvintes = new Set<() => void>();
const lidas = new Map<Uso, ConfigImpressora>();
const assinar = (f: () => void) => (ouvintes.add(f), () => void ouvintes.delete(f));

function configDe(uso: Uso): ConfigImpressora {
  if (!lidas.has(uso)) lidas.set(uso, lerConfig(uso));
  return lidas.get(uso)!;
}

/** Impressora deste aparelho para a cozinha ou o caixa: configuração salva e a função de imprimir. */
export function useImpressora(uso: Uso) {
  const config = useSyncExternalStore(assinar, () => configDe(uso), () => CONFIG_PADRAO);
  const mudar = useCallback((nova: ConfigImpressora) => {
    salvarConfig(uso, nova);
    lidas.set(uso, nova);
    ouvintes.forEach((f) => f());
  }, [uso]);
  const enviar = useCallback((linhas: LinhaCupom[]) => imprimir(linhas, configDe(uso)), [uso]);
  const atual = useCallback(() => configDe(uso), [uso]);
  const gaveta = useCallback(() => abrirGaveta(configDe(uso)), [uso]);
  return { config, mudar, imprimir: enviar, atual, abrirGaveta: gaveta };
}
