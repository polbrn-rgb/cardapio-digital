import type { FormaPagamento, PagamentoDoDia } from "@/domain/caixa";
import { mapearConta, type RespostaConta } from "./mapeamento";
import type { CaixaMesa } from "./tipos";

interface LinhaPagamento { id: string; forma: FormaPagamento; valor_centavos: number; troco_centavos: number; criado_em: string }
export interface RespostaCaixa { conta: RespostaConta; pagamentos: LinhaPagamento[] }

export function mapearCaixa(r: RespostaCaixa): CaixaMesa {
  return {
    conta: mapearConta(r.conta),
    pagamentos: r.pagamentos.map((p) => ({ id: p.id, forma: p.forma, valor: p.valor_centavos, troco: p.troco_centavos, criadoEm: p.criado_em })),
  };
}

interface LinhaDoDia { tab_id: string; forma: FormaPagamento; valor_centavos: number }

export const mapearPagamentosDoDia = (linhas: LinhaDoDia[]): PagamentoDoDia[] =>
  linhas.map((l) => ({ tabId: l.tab_id, forma: l.forma, valor: l.valor_centavos }));
