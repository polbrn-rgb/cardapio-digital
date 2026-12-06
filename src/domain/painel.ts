import type { StatusPedido } from "./pedido";

const minutosDesde = (iso: string, agora: Date) => Math.floor((agora.getTime() - new Date(iso).getTime()) / 60_000);

/** Tempo de espera de um pedido, para a cozinha: "agora", "12 min", "1 h 05". */
export function tempoDecorrido(desde: string, agora: Date): string {
  const min = minutosDesde(desde, agora);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`;
}

export type Urgencia = "normal" | "atencao" | "atrasado";

export function urgencia(desde: string, agora: Date): Urgencia {
  const min = minutosDesde(desde, agora);
  if (min >= 25) return "atrasado";
  if (min >= 15) return "atencao";
  return "normal";
}

/** Pedidos que precisam de confirmação vêm primeiro; o resto, do mais antigo ao mais novo. */
export function ordenarPedidos<T extends { status: StatusPedido; criadoEm: string }>(pedidos: T[]): T[] {
  const peso = (p: T) => (p.status === "aguardando_confirmacao" ? 0 : 1);
  return [...pedidos].sort((a, b) => peso(a) - peso(b) || a.criadoEm.localeCompare(b.criadoEm));
}

/** Ids que apareceram desde a última atualização (para tocar o som de pedido novo). */
export function idsNovos(anteriores: string[], atuais: { id: string }[]): string[] {
  const vistos = new Set(anteriores);
  return atuais.map((p) => p.id).filter((id) => !vistos.has(id));
}
