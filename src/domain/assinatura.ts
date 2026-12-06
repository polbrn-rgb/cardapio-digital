/** Mensalidade do restaurante. Datas no formato AAAA-MM-DD. */
export const DIAS_AVISO = 5;
export const DIAS_CARENCIA = 5;

export type Situacao = "em_dia" | "vencendo" | "atrasada" | "bloqueada";
export interface Assinatura { pagoAte: string | null; bloqueado: boolean }
/** `dias`: quantos faltam para vencer (em dia/vencendo) ou quantos já passou (atrasada/bloqueada). */
export interface SituacaoAssinatura { situacao: Situacao; dias: number | null }

const DIA_MS = 86_400_000;
const emDias = (data: string) => Date.parse(`${data}T00:00:00Z`) / DIA_MS;

export function situacaoAssinatura({ pagoAte, bloqueado }: Assinatura, hoje: string): SituacaoAssinatura {
  const faltam = pagoAte === null ? null : emDias(pagoAte) - emDias(hoje);
  if (bloqueado) return { situacao: "bloqueada", dias: faltam === null ? null : Math.max(0, -faltam) };
  if (faltam === null) return { situacao: "em_dia", dias: null };
  if (faltam > DIAS_AVISO) return { situacao: "em_dia", dias: faltam };
  if (faltam >= 0) return { situacao: "vencendo", dias: faltam };
  return { situacao: -faltam <= DIAS_CARENCIA ? "atrasada" : "bloqueada", dias: -faltam };
}

export const liberada = (a: Assinatura, hoje: string) => situacaoAssinatura(a, hoje).situacao !== "bloqueada";

/** Novo vencimento ao registrar um pagamento de `meses`. */
export function novoVencimento(pagoAte: string | null, hoje: string, meses: number): string {
  const base = pagoAte && pagoAte > hoje ? pagoAte : hoje;
  const [ano, mes, dia] = base.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(ano, mes - 1 + meses + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ano, mes - 1 + meses, Math.min(dia, ultimoDia))).toISOString().slice(0, 10);
}

/** Data de hoje no fuso do Brasil. */
export function hojeNoBrasil(agora = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
}

const emDiasTexto = (n: number) => (n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${n} dias`);
const diasTexto = (n: number) => `${n} ${n === 1 ? "dia" : "dias"}`;

export function rotuloSituacao({ situacao, dias }: SituacaoAssinatura): string {
  if (situacao === "em_dia") return dias === null ? "Cortesia" : "Em dia";
  if (situacao === "vencendo") return `Vence ${emDiasTexto(dias ?? 0)}`;
  if (situacao === "atrasada") return `Atrasada há ${diasTexto(dias ?? 0)}`;
  return "Bloqueada";
}

export function avisoParaAdmin({ situacao, dias }: SituacaoAssinatura): string | null {
  if (situacao === "vencendo") return `Sua mensalidade vence ${emDiasTexto(dias ?? 0)}.`;
  if (situacao !== "atrasada") return null;
  const faltam = DIAS_CARENCIA - (dias ?? 0) + 1;
  return `Sua mensalidade está atrasada há ${diasTexto(dias ?? 0)}. O sistema será suspenso ${emDiasTexto(faltam)} se o pagamento não for feito.`;
}

export const formatarData = (data: string) => data.split("-").reverse().join("/");
