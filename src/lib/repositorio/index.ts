import "server-only";
import { criarRepositorioMemoria } from "./memoria";
import { criarRepositorioSupabase } from "./supabase";
import type { Repositorio } from "./tipos";

const global = globalThis as { __repositorio?: Repositorio };

/** Com as variáveis do Supabase usa o banco real; sem elas (testes locais/CI), a memória. */
export function repositorio(): Repositorio {
  if (!global.__repositorio) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    global.__repositorio = url && chave ? criarRepositorioSupabase(url, chave) : criarRepositorioMemoria();
  }
  return global.__repositorio;
}
