/** Status do restaurante: fotos que o admin posta e o cliente vê ao tocar na logo (como stories). */
export interface FotoStatus {
  id: string;
  fotoUrl: string;
  legenda?: string;
  criadoEm: string;
}

export const STATUS_MAX = 5;
export const STATUS_HORAS = 24;
export const LEGENDA_MAX = 120;
const DURACAO_MS = STATUS_HORAS * 60 * 60_000;

/** Fotos ainda no ar (últimas 24 h), da mais antiga para a mais nova, que é a ordem de exibição. */
export function statusAtivos<T extends { criadoEm: string }>(lista: T[], agora: Date): T[] {
  const limite = agora.getTime() - DURACAO_MS;
  return lista.filter((s) => new Date(s.criadoEm).getTime() > limite).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
}

export const podePostar = (ativos: unknown[]) => ativos.length < STATUS_MAX;

export function validarLegenda(texto: string): { ok: true; legenda?: string } | { ok: false; erro: string } {
  const legenda = texto.trim();
  if (legenda.length > LEGENDA_MAX) return { ok: false, erro: `A legenda pode ter até ${LEGENDA_MAX} caracteres.` };
  return { ok: true, legenda: legenda || undefined };
}

/** Há foto que o cliente ainda não viu? `vistoAte` é o horário da última foto que ele já viu (null: nunca viu). */
export function temNovidade(ativos: { criadoEm: string }[], vistoAte: string | null): boolean {
  return ativos.some((s) => vistoAte === null || s.criadoEm > vistoAte);
}

/** Para o admin: "sai em 23 h", "sai em 30 min". */
export function expiraEm(criadoEm: string, agora: Date): string {
  const min = Math.max(1, Math.ceil((new Date(criadoEm).getTime() + DURACAO_MS - agora.getTime()) / 60_000));
  return min >= 60 ? `sai em ${Math.floor(min / 60)} h` : `sai em ${min} min`;
}
