import "server-only";
import { criarMemoria } from "./memoria";
import { criarRepositorioSupabase } from "./supabase";
import type { Repositorio, RepositorioEquipe } from "./tipos";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_CHAVE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
/** Sem as variáveis do Supabase (testes locais e CI), tudo roda em memória. */
export const usaSupabase = Boolean(SUPABASE_URL && SUPABASE_CHAVE);

const global = globalThis as { __memoria?: ReturnType<typeof criarMemoria>; __repositorio?: Repositorio };

export function memoria() {
  global.__memoria ??= criarMemoria();
  return global.__memoria;
}

/** Repositório do cliente (sem login). */
export function repositorio(): Repositorio {
  global.__repositorio ??= usaSupabase ? criarRepositorioSupabase(SUPABASE_URL!, SUPABASE_CHAVE!) : memoria().cliente;
  return global.__repositorio;
}

export type { RepositorioEquipe };
