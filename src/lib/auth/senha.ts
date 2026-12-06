const LETRAS = "abcdefghijkmnopqrstuvwxyz23456789"; // sem l, 0 e 1, que se confundem

/** Senha provisória para um novo membro da equipe (ele pode trocar depois). */
export function gerarSenha(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => LETRAS[b % LETRAS.length]).join("");
}
