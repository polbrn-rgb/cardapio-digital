import type { StatusPedido } from "@/domain/pedido";
import type { ItemConta } from "@/domain/tipos";
import type { TipoAlerta } from "./tipos";

export interface Pessoa { guestId: string; nome: string }
export interface Conta { id: string; mesa: number; confirmada: boolean; pessoas: Map<string, Pessoa> }
export interface PedidoMem { id: string; conta: Conta; pessoa: Pessoa; status: StatusPedido; criadoEm: string; itens: ItemConta[]; concluido: boolean }
export interface AlertaMem { id: string; conta: Conta; pessoa: Pessoa; tipo: TipoAlerta; criadoEm: string; atendido: boolean }

/** Estado compartilhado entre o lado do cliente e o da equipe (versão em memória do banco). */
export interface Estado {
  contas: Map<number, Conta>;
  pedidos: PedidoMem[];
  alertas: AlertaMem[];
  novoId: (prefixo: string) => string;
}

export function criarEstado(): Estado {
  let seq = 0;
  return { contas: new Map(), pedidos: [], alertas: [], novoId: (prefixo) => `${prefixo}${++seq}` };
}

export const SLUG_DEMO = "demo";
export const MESAS_DEMO = 30;
export const TAXA_DEMO = 10;
