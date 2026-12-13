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

interface PedidoResumo { tabId: string; mesa: number; cliente: string; status: StatusPedido; itens: { qtd: number }[] }

/** Mesas com 1º pedido aguardando confirmação (para o garçom confirmar de uma vez). */
export function pendentesPorMesa(pedidos: PedidoResumo[]) {
  const mesas = new Map<string, { tabId: string; mesa: number; clientes: string[]; itens: number }>();
  for (const p of pedidos.filter((x) => x.status === "aguardando_confirmacao")) {
    const m = mesas.get(p.tabId) ?? { tabId: p.tabId, mesa: p.mesa, clientes: [], itens: 0 };
    if (!m.clientes.includes(p.cliente)) m.clientes.push(p.cliente);
    m.itens += p.itens.reduce((s, i) => s + i.qtd, 0);
    mesas.set(p.tabId, m);
  }
  return [...mesas.values()];
}

/** Pedidos confirmados que ainda não saíram na impressora da cozinha (o 1º da mesa só sai depois de confirmado). */
export function paraImprimir<T extends { id: string; status: StatusPedido; criadoEm: string }>(impressos: Set<string>, pedidos: T[]): T[] {
  return ordenarPedidos(pedidos.filter((p) => p.status === "realizado" && !impressos.has(p.id)));
}

interface ParaGarcom { alertas: { id: string }[]; prontos: { id: string }[]; pedidos: { tabId: string; status: StatusPedido }[] }

/** Tudo que pede ação do garçom (chamado, pedido pronto, mesa nova), para vibrar e tocar quando chegar algo novo. */
export function avisosDoGarcom(p: ParaGarcom): { id: string }[] {
  const mesas = new Set(p.pedidos.filter((x) => x.status === "aguardando_confirmacao").map((x) => x.tabId));
  return [
    ...p.alertas.map((a) => ({ id: `alerta:${a.id}` })),
    ...p.prontos.map((x) => ({ id: `pronto:${x.id}` })),
    ...[...mesas].map((t) => ({ id: `mesa:${t}` })),
  ];
}
