export type ErroNome = "vazio" | "curto" | "longo";
export type ResultadoNome = { ok: true; nome: string } | { ok: false; erro: string; codigo: ErroNome };

const MIN = 2;
const MAX = 40;

export function validarNomeCliente(entrada: string): ResultadoNome {
  const nome = entrada.trim().replace(/\s+/g, " ");
  if (nome.length === 0) return { ok: false, erro: "Digite seu nome.", codigo: "vazio" };
  if (nome.length < MIN) return { ok: false, erro: `Use pelo menos ${MIN} letras.`, codigo: "curto" };
  if (nome.length > MAX) return { ok: false, erro: `Use no máximo ${MAX} caracteres.`, codigo: "longo" };
  return { ok: true, nome };
}
