/** Erro do Supabase em mensagem para a tela. Função que não existe = banco sem a migração nova. */
export function mensagemDoErro(erro: { message: string; code?: string }): string {
  if (erro.code === "PGRST202" || /could not find the function/i.test(erro.message)) {
    return "O banco de dados ainda não tem esta função. Aplique as migrações novas do Supabase (pasta supabase/migrations).";
  }
  return erro.message;
}
