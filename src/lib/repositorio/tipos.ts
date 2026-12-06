import type { StatusPedido } from "@/domain/pedido";
import type { Categoria, ItemConta, Produto } from "@/domain/tipos";

export interface Cardapio {
  restaurante: { slug: string; nome: string };
  mesa: number;
  categorias: Categoria[];
  produtos: Produto[];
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
