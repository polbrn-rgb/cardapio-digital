export type ResultadoNome = { ok: true; nome: string } | { ok: false; erro: string };

const MIN = 2;
const MAX = 40;

export function validarNomeCliente(entrada: string): ResultadoNome {
  const nome = entrada.trim().replace(/\s+/g, " ");
  if (nome.length === 0) return { ok: false, erro: "Digite seu nome." };
  if (nome.length < MIN) return { ok: false, erro: `Use pelo menos ${MIN} letras.` };
  if (nome.length > MAX) return { ok: false, erro: `Use no máximo ${MAX} caracteres.` };
  return { ok: true, nome };
}
