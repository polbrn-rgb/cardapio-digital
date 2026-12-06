"use client";

import { useEffect } from "react";
import { clienteNavegador } from "@/lib/auth/navegador";

/**
 * Chama `atualizar` sempre que pedidos, contas ou alertas mudarem no banco (tempo real do Supabase).
 * Sem Supabase, consulta a cada 3 s. Com Supabase, ainda consulta a cada 20 s por segurança.
 */
export function useAoVivo(atualizar: () => void) {
  useEffect(() => {
    const db = clienteNavegador();
    let espera: ReturnType<typeof setTimeout> | undefined;
    const avisar = () => {
      clearTimeout(espera);
      espera = setTimeout(atualizar, 300);
    };
    const canal = db?.channel("painel")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, avisar)
      .on("postgres_changes", { event: "*", schema: "public", table: "alerts" }, avisar)
      .on("postgres_changes", { event: "*", schema: "public", table: "tabs" }, avisar)
      .subscribe();
    const intervalo = setInterval(atualizar, db ? 20_000 : 3_000);
    return () => {
      clearInterval(intervalo);
      clearTimeout(espera);
      if (canal) db?.removeChannel(canal);
    };
  }, [atualizar]);
}
