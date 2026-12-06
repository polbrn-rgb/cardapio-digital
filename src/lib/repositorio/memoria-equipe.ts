import { SLUG_DEMO, type Estado } from "./estado-memoria";
import type { RepositorioEquipe } from "./tipos";

/** Lado da equipe da versão em memória. Segue as regras de supabase/migrations/0004. */
export function criarEquipeMemoria(estado: Estado): RepositorioEquipe {
  return {
    async meusRestaurantes() {
      return [{ slug: SLUG_DEMO, nome: "Seu Restaurante", papel: "admin" }];
    },

    async painel(slug) {
      if (slug !== SLUG_DEMO) throw new Error("Sem permissão.");
      return {
        pedidos: estado.pedidos.filter((p) => !p.concluido).map((p) => ({
          id: p.id, tabId: p.conta.id, mesa: p.conta.mesa, cliente: p.pessoa.nome, status: p.status, criadoEm: p.criadoEm,
          itens: p.itens.map(({ nome, qtd, adicionais, obs }) => ({ nome, qtd, adicionais, obs })),
        })),
        alertas: estado.alertas.filter((a) => !a.atendido).map((a) => ({
          id: a.id, mesa: a.conta.mesa, cliente: a.pessoa.nome, tipo: a.tipo, criadoEm: a.criadoEm,
        })),
      };
    },

    async confirmarMesa(tabId) {
      const conta = [...estado.contas.values()].find((c) => c.id === tabId);
      if (!conta) throw new Error("Sem permissão.");
      conta.confirmada = true;
      estado.pedidos.filter((p) => p.conta === conta && p.status === "aguardando_confirmacao").forEach((p) => (p.status = "realizado"));
    },

    async atenderAlerta(id) {
      estado.alertas.filter((a) => a.id === id).forEach((a) => (a.atendido = true));
    },

    async concluirPedido(id) {
      estado.pedidos.filter((p) => p.id === id).forEach((p) => (p.concluido = true));
    },
  };
}
