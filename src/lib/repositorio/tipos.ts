import type { AcessoEquipe } from "@/domain/acesso";
import type { Pagamento, PagamentoDoDia } from "@/domain/caixa";
import type { Assinatura } from "@/domain/assinatura";
import type { StatusPedido } from "@/domain/pedido";
import type { Categoria, ItemConta, Produto } from "@/domain/tipos";
import type { Idioma } from "@/domain/idioma";
import type { FotoStatus } from "@/domain/status";
import type { TemaId } from "@/themes/tema";

export interface Cardapio {
  restaurante: { slug: string; nome: string; corDestaque?: string; logoUrl?: string; observacoes: boolean; tema: TemaId; idiomas: Idioma[]; assinatura: Assinatura };
  mesa: number;
  categorias: Categoria[];
  produtos: Produto[];
  /** Fotos do status (no ar nas últimas 24 h), da mais antiga para a mais nova. */
  status: FotoStatus[];
}

export interface ItemContaMesa extends ItemConta {
  status: StatusPedido;
}

export interface ContaMesa {
  confirmada: boolean;
  meuGuestId: string;
  taxaServico: number;
  itens: ItemContaMesa[];
}

export interface ItemPedido {
  produtoId: string;
  qtd: number;
  adicionais: string[];
  obs?: string;
}

export type TipoAlerta = "garcom" | "conta";

export interface Acesso {
  slug: string;
  mesa: number;
  dispositivo: string;
}

/** Tudo que o app do cliente precisa do banco. Produção: Supabase. Testes: memória. */
export interface Repositorio {
  carregarCardapio(slug: string, mesa: number): Promise<Cardapio | null>;
  abrirMesa(acesso: Acesso, nome: string): Promise<void>;
  fazerPedido(acesso: Acesso, itens: ItemPedido[]): Promise<StatusPedido>;
  verConta(acesso: Acesso): Promise<ContaMesa>;
  criarAlerta(acesso: Acesso, tipo: TipoAlerta): Promise<void>;
}

export interface ItemPainel {
  nome: string;
  qtd: number;
  adicionais: { id: string; nome: string; precoCentavos: number }[];
  obs?: string;
}

export interface PedidoPainel {
  id: string;
  tabId: string;
  mesa: number;
  cliente: string;
  status: StatusPedido;
  criadoEm: string;
  itens: ItemPainel[];
}

export interface AlertaPainel {
  id: string;
  mesa: number;
  cliente?: string;
  tipo: TipoAlerta;
  criadoEm: string;
}

/** Pedido que a cozinha já concluiu e o garçom ainda não levou à mesa. */
export interface PedidoPronto {
  id: string;
  tabId: string;
  mesa: number;
  cliente: string;
  prontoEm: string;
  itens: { nome: string; qtd: number }[];
}

export interface Painel {
  pedidos: PedidoPainel[];
  prontos: PedidoPronto[];
  alertas: AlertaPainel[];
}

export interface RestauranteDaEquipe extends AcessoEquipe {
  slug: string;
  nome: string;
  assinatura: Assinatura;
}

export interface MesaAberta {
  tabId: string;
  mesa: number;
  confirmada: boolean;
  abertaEm: string;
  pessoas: number;
  subtotalCentavos: number;
  pediuConta: boolean;
}

export interface PagamentoRegistrado extends Pagamento { id: string; criadoEm: string }

/** Conta da mesa com o que já foi pago, para o caixa. */
export interface CaixaMesa { conta: ContaMesa; pagamentos: PagamentoRegistrado[] }

/** O que a equipe logada (cozinha, garçom, admin) pode fazer. */
export interface RepositorioEquipe {
  meusRestaurantes(): Promise<RestauranteDaEquipe[]>;
  painel(slug: string): Promise<Painel>;
  confirmarMesa(tabId: string): Promise<void>;
  atenderAlerta(alertaId: string): Promise<void>;
  concluirPedido(pedidoId: string): Promise<void>;
  /** Garçom levou à mesa um pedido que a cozinha já concluiu. */
  entregarPedido(pedidoId: string): Promise<void>;
  mesasAbertas(slug: string): Promise<MesaAberta[]>;
  contaDaMesa(tabId: string): Promise<ContaMesa>;
  fecharMesa(tabId: string): Promise<void>;
  caixaDaMesa(tabId: string): Promise<CaixaMesa>;
  registrarPagamento(tabId: string, pagamento: Pagamento): Promise<void>;
  /** Pagamentos recebidos no dia (AAAA-MM-DD, horário do Brasil). */
  pagamentosDoDia(slug: string, dia: string): Promise<PagamentoDoDia[]>;
}
