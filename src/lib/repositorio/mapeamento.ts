import type { FotoStatus } from "@/domain/status";
import type { AreaEquipe, Papel } from "@/domain/acesso";
import type { StatusPedido } from "@/domain/pedido";
import type { Adicional, Produto } from "@/domain/tipos";
import type { ContaMesa, MesaAberta, Painel, RestauranteDaEquipe, TipoAlerta } from "./tipos";

interface LinhaAdicional { id: string; nome: string; preco_centavos: number; grupo?: string | null; sabor?: boolean; esgotado?: boolean }

export interface LinhaProduto {
  id: string; category_id: string; nome: string; descricao: string | null;
  preco_centavos: number; foto_url: string | null; ativo: boolean; addons: LinhaAdicional[] | null; max_sabores?: number;
}

export interface RespostaConta {
  confirmada: boolean; meu_guest_id: string | null; taxa_servico: number;
  itens: {
    guest_id: string; nome_cliente: string; produto_id: string | null; nome: string; preco_unit_centavos: number;
    qtd: number; adicionais: LinhaAdicional[]; obs: string | null; status: StatusPedido;
  }[];
}

const mapearAdicional = (a: LinhaAdicional): Adicional => ({
  id: a.id, nome: a.nome, precoCentavos: a.preco_centavos, ...(a.grupo && { grupo: a.grupo }),
  ...(a.sabor && { sabor: true }), ...(a.esgotado && { esgotado: true }),
});

export function mapearProduto(l: LinhaProduto): Produto {
  return {
    id: l.id, categoriaId: l.category_id, nome: l.nome, descricao: l.descricao ?? undefined,
    precoCentavos: l.preco_centavos, fotoUrl: l.foto_url ?? undefined, ativo: l.ativo,
    adicionais: (l.addons ?? []).map(mapearAdicional),
    ...((l.max_sabores ?? 1) > 1 && { maxSabores: l.max_sabores }),
  };
}

export function mapearConta(r: RespostaConta): ContaMesa {
  return {
    confirmada: r.confirmada, meuGuestId: r.meu_guest_id ?? "", taxaServico: Number(r.taxa_servico),
    itens: r.itens.map((i) => ({
      guestId: i.guest_id, nomeCliente: i.nome_cliente, produtoId: i.produto_id ?? "", nome: i.nome,
      precoCentavos: i.preco_unit_centavos, qtd: i.qtd, adicionais: i.adicionais.map(mapearAdicional),
      obs: i.obs ?? undefined, status: i.status,
    })),
  };
}

interface RespostaPainel {
  pedidos: {
    id: string; tab_id: string; mesa: number; cliente: string; status: StatusPedido; criado_em: string;
    itens: { nome: string; qtd: number; adicionais: LinhaAdicional[]; obs: string | null }[];
  }[];
  /** Vem da migração 0016; antes dela o banco não manda. */
  prontos?: { id: string; tab_id: string; mesa: number; cliente: string; pronto_em: string; itens: { nome: string; qtd: number }[] }[];
  alertas: { id: string; mesa: number; cliente: string | null; tipo: TipoAlerta; criado_em: string }[];
}

export interface LinhaStatus { id: string; foto_url: string; legenda: string | null; criado_em: string }

export function mapearStatus(linhas: LinhaStatus[]): FotoStatus[] {
  return linhas.map((s) => ({ id: s.id, fotoUrl: s.foto_url, legenda: s.legenda ?? undefined, criadoEm: s.criado_em }));
}

export function mapearPainel(r: RespostaPainel): Painel {
  return {
    pedidos: r.pedidos.map((p) => ({
      id: p.id, tabId: p.tab_id, mesa: p.mesa, cliente: p.cliente, status: p.status, criadoEm: p.criado_em,
      itens: p.itens.map((i) => ({ nome: i.nome, qtd: i.qtd, adicionais: i.adicionais.map(mapearAdicional), obs: i.obs ?? undefined })),
    })),
    prontos: (r.prontos ?? []).map((p) => ({
      id: p.id, tabId: p.tab_id, mesa: p.mesa, cliente: p.cliente, prontoEm: p.pronto_em,
      itens: p.itens.map((i) => ({ nome: i.nome, qtd: i.qtd })),
    })),
    alertas: r.alertas.map((a) => ({ id: a.id, mesa: a.mesa, cliente: a.cliente ?? undefined, tipo: a.tipo, criadoEm: a.criado_em })),
  };
}

interface LinhaMesa {
  tab_id: string; mesa: number; confirmada: boolean; aberta_em: string; pessoas: number; subtotal_centavos: number; pediu_conta: boolean;
}

export function mapearMesas(linhas: LinhaMesa[]): MesaAberta[] {
  return linhas.map((m) => ({
    tabId: m.tab_id, mesa: m.mesa, confirmada: m.confirmada, abertaEm: m.aberta_em,
    pessoas: Number(m.pessoas), subtotalCentavos: Number(m.subtotal_centavos), pediuConta: m.pediu_conta,
  }));
}

export interface LinhaRestauranteEquipe {
  slug: string; nome: string; papel: Papel; areas: AreaEquipe[] | null; pago_ate: string | null; bloqueado: boolean;
}

export function mapearRestauranteEquipe(l: LinhaRestauranteEquipe): RestauranteDaEquipe {
  return { slug: l.slug, nome: l.nome, papel: l.papel, areas: l.areas ?? [], assinatura: { pagoAte: l.pago_ate, bloqueado: l.bloqueado } };
}
