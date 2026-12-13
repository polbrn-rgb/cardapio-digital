"use client";

import { useEffect } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { clienteNavegador } from "@/lib/auth/navegador";

const TABELAS = ["orders", "alerts", "tabs"] as const;
const FALHAS = new Set(["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"]);

/**
 * Chama `atualizar` sempre que pedidos, contas ou alertas mudarem no banco (tempo real do Supabase).
 * No celular o canal cai quando a tela bloqueia: por isso reconecta sozinho, atualiza ao voltar
 * para a tela e ainda consulta a cada 5 s (3 s sem Supabase) por segurança.
 */
export function useAoVivo(atualizar: () => void) {
  useEffect(() => {
    const db = clienteNavegador();
    let ativo = true;
    let canal: RealtimeChannel | undefined;
    let espera: ReturnType<typeof setTimeout> | undefined;
    let religar: ReturnType<typeof setTimeout> | undefined;
    const avisar = () => {
      clearTimeout(espera);
      espera = setTimeout(atualizar, 150);
    };

    async function conectar() {
      if (!db || !ativo) return;
      if (canal) void db.removeChannel(canal);
      // o canal só recebe os pedidos (RLS) se entrar com o login da equipe
      const { data } = await db.auth.getSession();
      if (!ativo) return;
      if (data.session) db.realtime.setAuth(data.session.access_token);
      canal = TABELAS.reduce(
        (c, table) => c.on("postgres_changes", { event: "*", schema: "public", table }, avisar),
        db.channel(`painel-${Date.now()}`),
      ).subscribe((status) => {
        if (status === "SUBSCRIBED") atualizar();
        else if (FALHAS.has(status) && ativo) {
          clearTimeout(religar);
          religar = setTimeout(conectar, 2_000);
        }
      });
    }

    const aoVoltar = () => {
      if (document.visibilityState === "hidden") return;
      atualizar();
      if (canal?.state !== "joined") void conectar();
    };
    void conectar();
    document.addEventListener("visibilitychange", aoVoltar);
    window.addEventListener("online", aoVoltar);
    const intervalo = setInterval(atualizar, db ? 5_000 : 3_000);
    return () => {
      ativo = false;
      clearInterval(intervalo);
      clearTimeout(espera);
      clearTimeout(religar);
      document.removeEventListener("visibilitychange", aoVoltar);
      window.removeEventListener("online", aoVoltar);
      if (canal) void db?.removeChannel(canal);
    };
  }, [atualizar]);
}
