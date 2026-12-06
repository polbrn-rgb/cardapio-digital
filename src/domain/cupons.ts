import { NOME_FORMA, type Fechamento, type Pagamento } from "./caixa";
import { rotuloAdicional } from "./combo";
import type { LinhaCupom } from "./cupom";
import type { ResumoConta } from "./conta";
import { subtotalItem } from "./item";
import { formatarMoeda as moeda } from "./moeda";
import type { Adicional } from "./tipos";

/** Data e hora no fuso do Brasil: "06/12/2026 20:31". */
export function dataHora(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })
    .format(new Date(iso)).replace(",", "");
}

interface ItemComanda { nome: string; qtd: number; adicionais: Pick<Adicional, "nome" | "grupo" | "sabor">[]; obs?: string }
export interface PedidoComanda { mesa: number; cliente: string; criadoEm: string; itens: ItemComanda[] }

/** Comanda da cozinha: letra grande na mesa e nos itens, observação destacada. */
export function cupomComanda(p: PedidoComanda): LinhaCupom[] {
  return [
    { tipo: "titulo", texto: `MESA ${p.mesa}` },
    { tipo: "centro", texto: `${p.cliente} - ${dataHora(p.criadoEm)}` },
    { tipo: "separador" },
    ...p.itens.flatMap((i): LinhaCupom[] => [
      { tipo: "titulo", texto: `${i.qtd}x ${i.nome}` },
      ...i.adicionais.map((a): LinhaCupom => ({ tipo: "texto", texto: rotuloAdicional(a), recuo: 3 })),
      ...(i.obs ? [{ tipo: "texto", texto: `OBS: ${i.obs}`, negrito: true, recuo: 3 } as const] : []),
    ]),
    { tipo: "separador" },
  ];
}

export interface DadosConferencia {
  restaurante: string;
  mesa: number;
  quando: string;
  taxaServico: number;
  resumo: ResumoConta;
  pagamentos: Pagamento[];
}

function blocoPessoas(resumo: ResumoConta): LinhaCupom[] {
  return resumo.pessoas.flatMap((p): LinhaCupom[] => [
    { tipo: "texto", texto: p.nome.toUpperCase(), negrito: true },
    ...p.itens.flatMap((i): LinhaCupom[] => [
      { tipo: "valor", rotulo: `${i.qtd}x ${i.nome}`, valor: moeda(subtotalItem(i)) },
      ...i.adicionais.map((a): LinhaCupom => ({ tipo: "texto", texto: rotuloAdicional(a), recuo: 3 })),
    ]),
    { tipo: "valor", rotulo: `Total ${p.nome}`, valor: moeda(p.total) },
    { tipo: "espaco" },
  ]);
}

function blocoPagamentos(pagamentos: Pagamento[], total: number): LinhaCupom[] {
  if (!pagamentos.length) return [];
  const pago = pagamentos.reduce((s, p) => s + p.valor, 0);
  return [
    { tipo: "separador" },
    ...pagamentos.flatMap((p): LinhaCupom[] => [
      { tipo: "valor", rotulo: NOME_FORMA[p.forma], valor: moeda(p.valor + p.troco) },
      ...(p.troco ? [{ tipo: "valor", rotulo: "  Troco", valor: moeda(p.troco) } as const] : []),
    ]),
    { tipo: "valor", rotulo: pago >= total ? "PAGO" : "FALTA PAGAR", valor: moeda(Math.max(0, total - pago)), negrito: true },
  ];
}

/** Conferência de conta (não fiscal): itens por pessoa, serviço, total e pagamentos. */
export function cupomConferencia(d: DadosConferencia): LinhaCupom[] {
  return [
    { tipo: "titulo", texto: d.restaurante },
    { tipo: "centro", texto: "CONFERENCIA DE CONTA" },
    { tipo: "valor", rotulo: `Mesa ${d.mesa}`, valor: dataHora(d.quando) },
    { tipo: "separador" },
    ...blocoPessoas(d.resumo),
    { tipo: "separador" },
    { tipo: "valor", rotulo: "Subtotal", valor: moeda(d.resumo.subtotal) },
    ...(d.resumo.taxa ? [{ tipo: "valor", rotulo: `Servico (${d.taxaServico}%)`, valor: moeda(d.resumo.taxa) } as const] : []),
    { tipo: "titulo", texto: `TOTAL ${moeda(d.resumo.total)}` },
    ...blocoPagamentos(d.pagamentos, d.resumo.total),
    { tipo: "separador" },
    { tipo: "centro", texto: "NAO E DOCUMENTO FISCAL" },
  ];
}

/** Fechamento do caixa do dia. */
export function cupomFechamento(restaurante: string, dia: string, f: Fechamento): LinhaCupom[] {
  return [
    { tipo: "titulo", texto: restaurante },
    { tipo: "centro", texto: `FECHAMENTO DO CAIXA ${dia.split("-").reverse().join("/")}` },
    { tipo: "separador" },
    ...Object.entries(f.porForma).map(([forma, v]): LinhaCupom => ({ tipo: "valor", rotulo: NOME_FORMA[forma as keyof typeof NOME_FORMA], valor: moeda(v) })),
    { tipo: "separador" },
    { tipo: "valor", rotulo: "TOTAL", valor: moeda(f.total), negrito: true },
    { tipo: "valor", rotulo: "Mesas atendidas", valor: String(f.mesas) },
    { tipo: "valor", rotulo: "Ticket medio", valor: moeda(f.ticketMedio) },
  ];
}
