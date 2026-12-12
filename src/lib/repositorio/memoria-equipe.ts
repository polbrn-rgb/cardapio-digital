import { faltaPagar } from "@/domain/caixa";
import { resumirConta } from "@/domain/conta";
import { hojeNoBrasil } from "@/domain/assinatura";
import { subtotalItem } from "@/domain/item";
import { contaCompleta, EU_DEMO, SLUG_DEMO, type Estado } from "./estado-memoria";
import type { RepositorioEquipe } from "./tipos";

/** Lado da equipe da versão em memória. Segue as regras de supabase/migrations/0004. */
export function criarEquipeMemoria(estado: Estado): RepositorioEquipe {
  const contaPorId = (id: string) => {
    const conta = [...estado.contas.values()].find((c) => c.id === id);
    if (!conta) throw new Error("Sem permissão.");
    return conta;
  };
  const caixaDe = (tabId: string) => ({
    conta: contaCompleta(estado, contaPorId(tabId)),
    pagamentos: estado.pagamentos.filter((p) => p.tabId === tabId).map(({ id, forma, valor, troco, criadoEm }) => ({ id, forma, valor, troco, criadoEm })),
  });
  return {
    async meusRestaurantes() {
      const eu = estado.loja.equipe.find((m) => m.userId === EU_DEMO.userId);
      return eu ? [{ slug: SLUG_DEMO, nome: estado.loja.marca.nome, papel: eu.papel, areas: eu.areas, assinatura: estado.loja.assinatura }] : [];
    },

    async painel(slug) {
      if (slug !== SLUG_DEMO) throw new Error("Sem permissão.");
      return {
        pedidos: estado.pedidos.filter((p) => !p.concluido).map((p) => ({
          id: p.id, tabId: p.conta.id, mesa: p.conta.mesa, cliente: p.pessoa.nome, status: p.status, criadoEm: p.criadoEm,
          itens: p.itens.map(({ nome, qtd, adicionais, obs }) => ({ nome, qtd, adicionais, obs })),
        })),
        prontos: estado.pedidos.filter((p) => p.concluido && !p.entregue && estado.contas.get(p.conta.mesa) === p.conta).map((p) => ({
          id: p.id, tabId: p.conta.id, mesa: p.conta.mesa, cliente: p.pessoa.nome, prontoEm: p.prontoEm!,
          itens: p.itens.map(({ nome, qtd }) => ({ nome, qtd })),
        })),
        alertas: estado.alertas.filter((a) => !a.atendido).map((a) => ({
          id: a.id, mesa: a.conta.mesa, cliente: a.pessoa.nome, tipo: a.tipo, criadoEm: a.criadoEm,
        })),
      };
    },

    async confirmarMesa(tabId) {
      const conta = contaPorId(tabId);
      conta.confirmada = true;
      estado.pedidos.filter((p) => p.conta === conta && p.status === "aguardando_confirmacao").forEach((p) => (p.status = "realizado"));
    },

    async atenderAlerta(id) {
      estado.alertas.filter((a) => a.id === id).forEach((a) => (a.atendido = true));
    },

    async concluirPedido(id) {
      const agora = new Date().toISOString();
      estado.pedidos.filter((p) => p.id === id && !p.concluido).forEach((p) => Object.assign(p, { concluido: true, prontoEm: agora }));
    },

    async entregarPedido(id) {
      estado.pedidos.filter((p) => p.id === id && p.concluido).forEach((p) => (p.entregue = true));
    },

    async mesasAbertas(slug) {
      if (slug !== SLUG_DEMO) throw new Error("Sem permissão.");
      return [...estado.contas.values()].sort((a, b) => a.mesa - b.mesa).map((c) => ({
        tabId: c.id, mesa: c.mesa, confirmada: c.confirmada, abertaEm: c.abertaEm, pessoas: c.pessoas.size,
        subtotalCentavos: contaCompleta(estado, c).itens.reduce((s, i) => s + subtotalItem(i), 0),
        pediuConta: estado.alertas.some((a) => a.conta === c && a.tipo === "conta" && !a.atendido),
      }));
    },

    async contaDaMesa(tabId) {
      return contaCompleta(estado, contaPorId(tabId));
    },

    async fecharMesa(tabId) {
      const conta = contaPorId(tabId);
      estado.contas.delete(conta.mesa);
      estado.alertas.filter((a) => a.conta === conta).forEach((a) => (a.atendido = true));
    },

    async caixaDaMesa(tabId) {
      return caixaDe(tabId);
    },

    async registrarPagamento(tabId, pagamento) {
      const { conta, pagamentos } = caixaDe(tabId);
      const falta = faltaPagar(resumirConta(conta.itens, conta.taxaServico).total, pagamentos);
      if (pagamento.valor < 1 || pagamento.valor > falta) throw new Error("O valor passa do que falta pagar.");
      if (pagamento.troco && pagamento.forma !== "dinheiro") throw new Error("Só tem troco no dinheiro.");
      estado.pagamentos.push({ id: estado.novoId("pg"), tabId, ...pagamento, criadoEm: new Date().toISOString() });
    },

    async pagamentosDoDia(slug, dia) {
      if (slug !== SLUG_DEMO) throw new Error("Sem permissão.");
      return estado.pagamentos.filter((p) => hojeNoBrasil(new Date(p.criadoEm)) === dia)
        .map(({ tabId, forma, valor }) => ({ tabId, forma, valor }));
    },
  };
}
