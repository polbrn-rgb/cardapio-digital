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

/** Troca a senha de quem está logado e tira a marca de senha provisória. Devolve o erro, ou null. */
export async function trocarSenha(nova: string): Promise<string | null> {
  if (!usaSupabase) return (await usuarioAtual()) ? null : "Faça login."; // demo: a senha fixa não muda
  const { error } = await (await clienteServidor()).auth.updateUser({ password: nova, data: { trocar_senha: false } });
  if (!error) return null;
  return error.code === "same_password" ? "Escolha uma senha diferente da atual." : "Não foi possível trocar a senha. Entre de novo e tente outra vez.";
}

/** Quem entrou com senha provisória precisa escolher a própria. */
export async function precisaTrocarSenha(): Promise<boolean> {
  if (!usaSupabase) return false;
  const { data } = await (await clienteServidor()).auth.getUser();
  return data.user?.user_metadata?.trocar_senha === true;
}

/** Manda o e-mail com o link de nova senha (volta para `voltarPara`). Não diz se o e-mail existe. */
export async function pedirNovaSenha(email: string, voltarPara: string): Promise<void> {
  if (!usaSupabase) return;
  await (await clienteServidor()).auth.resetPasswordForEmail(email, { redirectTo: voltarPara });
}

/**
 * Link do e-mail de recuperação: entra para a pessoa escolher a senha nova.
 * `code`: e-mail padrão do Supabase (precisa abrir no mesmo navegador em que pediu).
 * `tokenHash`: modelo de e-mail próprio (funciona em qualquer navegador; exige SMTP próprio no Supabase).
 */
export async function confirmarRecuperacao({ code, tokenHash }: { code?: string; tokenHash?: string }): Promise<boolean> {
  if (!usaSupabase) {
    if (tokenHash !== "demo" && code !== "demo") return false;
    (await cookies()).set(COOKIE_DEMO, "1", { httpOnly: true, sameSite: "lax", path: "/" });
    return true;
  }
  const auth = (await clienteServidor()).auth;
  if (tokenHash) return !(await auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })).error;
  return Boolean(code) && !(await auth.exchangeCodeForSession(code!)).error;
}
