import type { FotoStatus } from "@/domain/status";
import type { FormaPagamento } from "@/domain/caixa";
import type { StatusPedido } from "@/domain/pedido";
import type { Categoria, ItemConta, Produto } from "@/domain/tipos";
import { categoriasDemo, produtosDemo } from "./dados-demo";
import type { ContaMesa, TipoAlerta } from "./tipos";
import type { Assinatura } from "@/domain/assinatura";
import type { Marca, MembroEquipe } from "./tipos-admin";
import type { RestaurantePlataforma } from "./tipos-plataforma";

export interface Pessoa { guestId: string; nome: string }
export interface Conta { id: string; mesa: number; confirmada: boolean; abertaEm: string; pessoas: Map<string, Pessoa> }
export interface PedidoMem { id: string; conta: Conta; pessoa: Pessoa; status: StatusPedido; criadoEm: string; itens: ItemConta[]; concluido: boolean; prontoEm?: string; entregue?: boolean }
export interface PagamentoMem { id: string; tabId: string; forma: FormaPagamento; valor: number; troco: number; criadoEm: string }
export interface AlertaMem { id: string; conta: Conta; pessoa: Pessoa; tipo: TipoAlerta; criadoEm: string; atendido: boolean }

/** Restaurante demo editável pelo admin (na memória). */
export interface Loja {
  marca: Marca;
  mesas: number;
  categorias: Categoria[];
  produtos: Produto[];
  equipe: MembroEquipe[];
  assinatura: Assinatura;
  status: FotoStatus[];
}

/** Estado compartilhado entre o lado do cliente e o da equipe (versão em memória do banco). */
export interface Estado {
  contas: Map<number, Conta>;
  pedidos: PedidoMem[];
  alertas: AlertaMem[];
  pagamentos: PagamentoMem[];
  loja: Loja;
  /** Restaurantes criados pelo dono no painel da plataforma (só a lista; o cardápio na memória é só o demo). */
  outrosRestaurantes: RestaurantePlataforma[];
  novoId: (prefixo: string) => string;
}

export const SLUG_DEMO = "demo";
export const MESAS_DEMO = 80; // na memória, mais mesas para os testes E2E não se cruzarem
export const ID_RESTAURANTE_DEMO = "r-demo";
export const EU_DEMO = { userId: "u-equipe", email: "equipe@demo.local" };

function lojaDemo(): Loja {
  return {
    marca: { nome: "Seu Restaurante", tema: "fresco", config: { taxaServico: 10, observacoes: true, idiomas: ["pt", "en", "es"] } },
    mesas: MESAS_DEMO,
    categorias: structuredClone(categoriasDemo),
    produtos: structuredClone(produtosDemo),
    equipe: [{ ...EU_DEMO, papel: "admin", areas: [] }],
    assinatura: { pagoAte: null, bloqueado: false },
    status: [],
  };
}

export function criarEstado(): Estado {
  let seq = 0;
  return { contas: new Map(), pedidos: [], alertas: [], pagamentos: [], loja: lojaDemo(), outrosRestaurantes: [], novoId: (prefixo) => `${prefixo}${++seq}` };
}

export function contaCompleta(estado: Estado, conta: Conta): ContaMesa {
  const itens = estado.pedidos.filter((p) => p.conta === conta).flatMap((p) => p.itens.map((i) => ({ ...i, status: p.status })));
  return { confirmada: conta.confirmada, meuGuestId: "", taxaServico: estado.loja.marca.config.taxaServico, itens };
}
