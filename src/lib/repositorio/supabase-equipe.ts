import type { SupabaseClient } from "@supabase/supabase-js";
import { mapearConta, mapearMesas, mapearPainel, mapearRestauranteEquipe, type LinhaRestauranteEquipe } from "./mapeamento";
import { mensagemDoErro } from "./erro-banco";
import { mapearCaixa, mapearPagamentosDoDia } from "./mapeamento-caixa";
import type { RepositorioEquipe } from "./tipos";

/** Repositório da equipe: usa o cliente Supabase da pessoa logada (as funções do banco checam a permissão). */
export function criarEquipeSupabase(db: SupabaseClient): RepositorioEquipe {
  async function rpc<T>(nome: string, args?: object): Promise<T> {
    const { data, error } = await db.rpc(nome, args);
    if (error) throw new Error(mensagemDoErro(error));
    return data as T;
  }
  return {
    meusRestaurantes: async () => (await rpc<LinhaRestauranteEquipe[]>("meus_restaurantes")).map(mapearRestauranteEquipe),
    painel: async (slug) => mapearPainel(await rpc("painel", { p_slug: slug })),
    confirmarMesa: async (id) => { await rpc("confirmar_mesa", { p_tab: id }); },
    atenderAlerta: async (id) => { await rpc("atender_alerta", { p_alerta: id }); },
    concluirPedido: async (id) => { await rpc("concluir_pedido", { p_pedido: id }); },
    entregarPedido: async (id) => { await rpc("entregar_pedido", { p_pedido: id }); },
    mesasAbertas: async (slug) => mapearMesas(await rpc("mesas_abertas", { p_slug: slug })),
    contaDaMesa: async (id) => mapearConta(await rpc("conta_mesa", { p_tab: id })),
    fecharMesa: async (id) => { await rpc("fechar_mesa", { p_tab: id }); },
    caixaDaMesa: async (id) => mapearCaixa(await rpc("caixa_mesa", { p_tab: id })),
    registrarPagamento: async (id, p) => {
      await rpc("registrar_pagamento", { p_tab: id, p_forma: p.forma, p_valor: p.valor, p_troco: p.troco });
    },
    pagamentosDoDia: async (slug, dia) => mapearPagamentosDoDia(await rpc("pagamentos_do_dia", { p_slug: slug, p_dia: dia })),
  };
}
