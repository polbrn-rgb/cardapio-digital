"use client";

import { useEffect } from "react";

/** Mantém a tela do celular acesa no painel: com a tela apagada o aparelho para de receber avisos. */
export function useTelaLigada(): void {
  useEffect(() => {
    let trava: { release: () => Promise<void> | void } | undefined;
    let ativo = true;
    const pedir = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const t = await navigator.wakeLock?.request("screen");
        if (ativo) trava = t; else void t?.release();
      } catch {
        // sem permissão (bateria fraca, navegador antigo): segue sem travar a tela
      }
    };
    void pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      ativo = false;
      document.removeEventListener("visibilitychange", pedir);
      void trava?.release();
    };
  }, []);
}
