import type { StatusPedido } from "@/domain/pedido";
import type { Adicional, Produto } from "@/domain/tipos";
import type { ContaMesa } from "./tipos";

interface LinhaAdicional { id: string; nome: string; preco_centavos: number }

export interface LinhaProduto {
  id: string; category_id: string; nome: string; descricao: string | null;
  preco_centavos: number; foto_url: string | null; ativo: boolean; addons: LinhaAdicional[] | null;
}

interface RespostaConta {
  confirmada: boolean; meu_guest_id: string; taxa_servico: number;
  itens: {
    guest_id: string; nome_cliente: string; produto_id: string | null; nome: string; preco_unit_centavos: number;
    qtd: number; adicionais: LinhaAdicional[]; obs: string | null; status: StatusPedido;
  }[];
}

const mapearAdicional = (a: LinhaAdicional): Adicional => ({ id: a.id, nome: a.nome, precoCentavos: a.preco_centavos });

export function mapearProduto(l: LinhaProduto): Produto {
  return {
    id: l.id, categoriaId: l.category_id, nome: l.nome, descricao: l.descricao ?? undefined,
    precoCentavos: l.preco_centavos, fotoUrl: l.foto_url ?? undefined, ativo: l.ativo,
    adicionais: (l.addons ?? []).map(mapearAdicional),
  };
}

export function mapearConta(r: RespostaConta): ContaMesa {
  return {
    confirmada: r.confirmada, meuGuestId: r.meu_guest_id, taxaServico: Number(r.taxa_servico),
    itens: r.itens.map((i) => ({
      guestId: i.guest_id, nomeCliente: i.nome_cliente, produtoId: i.produto_id ?? "", nome: i.nome,
      precoCentavos: i.preco_unit_centavos, qtd: i.qtd, adicionais: i.adicionais.map(mapearAdicional),
      obs: i.obs ?? undefined, status: i.status,
    })),
  };
}
