/** Regra da senha escolhida pela própria pessoa. Devolve o erro, ou null se está ok. */
export function validarNovaSenha(senha: string, confirmacao: string): string | null {
  if (senha.length < 8) return "A senha precisa ter pelo menos 8 caracteres.";
  if (senha.length > 72) return "A senha pode ter no máximo 72 caracteres.";
  if (/^\d+$/.test(senha)) return "Use letras e números, não só números.";
  if (senha !== confirmacao) return "As duas senhas não são iguais.";
  return null;
}
