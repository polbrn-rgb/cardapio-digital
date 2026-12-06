import { z } from "zod";

export type Resultado<T> = { ok: true; dados: T } | { ok: false; erro: string };

/** Roda uma ação do servidor e transforma erros em mensagem para a tela. */
export async function executar<T>(acao: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return { ok: true, dados: await acao() };
  } catch (e) {
    const erro = e instanceof z.ZodError ? "Dados inválidos." : e instanceof Error ? e.message : "Erro inesperado.";
    return { ok: false, erro };
  }
}
