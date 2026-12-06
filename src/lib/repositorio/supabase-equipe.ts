import type { SupabaseClient } from "@supabase/supabase-js";
import { mapearConta, mapearMesas, mapearPainel, mapearRestauranteEquipe, type LinhaRestauranteEquipe } from "./mapeamento";
import type { RepositorioEquipe } from "./tipos";

/** Repositório da equipe: usa o cliente Supabase da pessoa logada (as funções do banco checam a permissão). */
export function criarEquipeSupabase(db: SupabaseClient): RepositorioEquipe {
  async function rpc<T>(nome: string, args?: object): Promise<T> {
    const { data, error } = await db.rpc(nome, args);
    if (error) throw new Error(error.message);
    return data as T;
  }
  return {
    meusRestaurantes: async () => (await rpc<LinhaRestauranteEquipe[]>("meus_restaurantes")).map(mapearRestauranteEquipe),
    painel: async (slug) => mapearPainel(await rpc("painel", { p_slug: slug })),
    confirmarMesa: async (id) => { await rpc("confirmar_mesa", { p_tab: id }); },
    atenderAlerta: async (id) => { await rpc("atender_alerta", { p_alerta: id }); },
    concluirPedido: async (id) => { await rpc("concluir_pedido", { p_pedido: id }); },
    mesasAbertas: async (slug) => mapearMesas(await rpc("mesas_abertas", { p_slug: slug })),
    contaDaMesa: async (id) => mapearConta(await rpc("conta_mesa", { p_tab: id })),
    fecharMesa: async (id) => { await rpc("fechar_mesa", { p_tab: id }); },
  };
}
