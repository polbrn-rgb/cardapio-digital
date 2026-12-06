import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, usaSupabase } from "../repositorio";
import { gerarSenha } from "./senha";

export interface UsuarioGarantido { id: string; email: string; senhaProvisoria?: string }

/** Acha a conta do e-mail ou cria uma com senha provisória. Usa a chave secreta: só chamar depois de checar que é admin. */
export async function garantirUsuario(emailInformado: string): Promise<UsuarioGarantido> {
  const email = emailInformado.trim().toLowerCase();
  if (!usaSupabase) return { id: `u-${email}`, email, senhaProvisoria: gerarSenha() };
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!chave) throw new Error("Falta configurar SUPABASE_SECRET_KEY no servidor.");
  const db = createClient(SUPABASE_URL!, chave, { auth: { persistSession: false } });
  const { data: id } = await db.rpc("id_usuario_por_email", { p_email: email });
  if (id) return { id: id as string, email };
  const senhaProvisoria = gerarSenha();
  const { data, error } = await db.auth.admin.createUser({ email, password: senhaProvisoria, email_confirm: true });
  if (error || !data.user) throw new Error("Não foi possível criar o acesso.");
  return { id: data.user.id, email, senhaProvisoria };
}
