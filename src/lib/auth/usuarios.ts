import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, usaSupabase } from "../repositorio";
import { gerarSenha } from "./senha";

export interface UsuarioGarantido { id: string; email: string; senhaProvisoria?: string }

/** Cliente com a chave secreta: só usar depois de checar que quem pediu é admin ou dono. */
function clienteSecreto() {
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!chave) throw new Error("Falta configurar SUPABASE_SECRET_KEY no servidor.");
  return createClient(SUPABASE_URL!, chave, { auth: { persistSession: false } });
}

/** Acha a conta do e-mail ou cria uma com senha provisória (a pessoa troca no 1º login). */
export async function garantirUsuario(emailInformado: string): Promise<UsuarioGarantido> {
  const email = emailInformado.trim().toLowerCase();
  if (!usaSupabase) return { id: `u-${email}`, email, senhaProvisoria: gerarSenha() };
  const db = clienteSecreto();
  const { data: id } = await db.rpc("id_usuario_por_email", { p_email: email });
  if (id) return { id: id as string, email };
  const senhaProvisoria = gerarSenha();
  const { data, error } = await db.auth.admin.createUser({ email, password: senhaProvisoria, email_confirm: true, user_metadata: { trocar_senha: true } });
  if (error || !data.user) throw new Error("Não foi possível criar o acesso.");
  return { id: data.user.id, email, senhaProvisoria };
}

/**
 * Gera uma senha provisória nova para quem esqueceu a dele.
 * `soDeUmRestaurante`: o admin de um restaurante não pode trocar a senha de quem também trabalha em outro (nem do dono).
 */
export async function novaSenhaProvisoria(userId: string, { soDeUmRestaurante }: { soDeUmRestaurante: boolean }): Promise<string> {
  const senha = gerarSenha();
  if (!usaSupabase) return senha;
  const db = clienteSecreto();
  if (soDeUmRestaurante) {
    const { data: vinculos, error } = await db.rpc("vinculos_do_usuario", { p_user: userId });
    if (error || Number(vinculos) > 1) {
      throw new Error("Essa pessoa também tem acesso em outro restaurante. Ela mesma precisa usar \"Esqueci minha senha\".");
    }
  }
  const { error } = await db.auth.admin.updateUserById(userId, { password: senha, user_metadata: { trocar_senha: true } });
  if (error) throw new Error("Não foi possível gerar a senha nova.");
  return senha;
}
