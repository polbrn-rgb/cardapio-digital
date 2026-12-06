import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { criarAdminSupabase } from "../repositorio/supabase-admin";
import { criarEquipeSupabase } from "../repositorio/supabase-equipe";
import { criarPlataformaSupabase } from "../repositorio/supabase-plataforma";
import type { RepositorioAdmin } from "../repositorio/tipos-admin";
import type { RepositorioPlataforma } from "../repositorio/tipos-plataforma";
import { memoria, SUPABASE_CHAVE, SUPABASE_URL, usaSupabase, type RepositorioEquipe } from "../repositorio";

/** Login de demonstração, usado só quando não há Supabase (testes locais e CI). */
export const LOGIN_DEMO = { email: "equipe@demo.local", senha: "demo1234" };
const COOKIE_DEMO = "sessao-demo";

async function clienteServidor() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL!, SUPABASE_CHAVE!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // chamado durante a renderização: o proxy.ts renova a sessão
        }
      },
    },
  });
}

export async function usuarioAtual(): Promise<{ email: string } | null> {
  if (!usaSupabase) return (await cookies()).has(COOKIE_DEMO) ? { email: LOGIN_DEMO.email } : null;
  const { data } = await (await clienteServidor()).auth.getUser();
  return data.user ? { email: data.user.email ?? "" } : null;
}

/** Devolve a mensagem de erro, ou null se entrou. */
export async function entrar(email: string, senha: string): Promise<string | null> {
  const erro = "E-mail ou senha incorretos.";
  if (!usaSupabase) {
    if (email !== LOGIN_DEMO.email || senha !== LOGIN_DEMO.senha) return erro;
    (await cookies()).set(COOKIE_DEMO, "1", { httpOnly: true, sameSite: "lax", path: "/" });
    return null;
  }
  const { error } = await (await clienteServidor()).auth.signInWithPassword({ email, password: senha });
  return error ? erro : null;
}

export async function sair(): Promise<void> {
  if (!usaSupabase) return void (await cookies()).delete(COOKIE_DEMO);
  await (await clienteServidor()).auth.signOut();
}

/** Repositório com as permissões da pessoa logada. */
export async function repositorioEquipe(): Promise<RepositorioEquipe> {
  if (!usaSupabase) {
    if (!(await usuarioAtual())) throw new Error("Faça login.");
    return memoria().equipe;
  }
  return criarEquipeSupabase(await clienteServidor());
}

/** Repositório do admin; as funções do banco recusam quem não é admin do restaurante. */
export async function repositorioAdmin(): Promise<RepositorioAdmin> {
  if (!usaSupabase) {
    if (!(await usuarioAtual())) throw new Error("Faça login.");
    return memoria().admin;
  }
  return criarAdminSupabase(await clienteServidor());
}

/** Repositório do dono da plataforma; as funções do banco recusam quem não está na tabela `donos`. */
export async function repositorioPlataforma(): Promise<RepositorioPlataforma> {
  if (!usaSupabase) {
    if (!(await usuarioAtual())) throw new Error("Faça login.");
    return memoria().plataforma;
  }
  return criarPlataformaSupabase(await clienteServidor());
}
