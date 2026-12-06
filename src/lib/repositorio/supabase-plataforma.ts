import type { SupabaseClient } from "@supabase/supabase-js";
import type { RepositorioPlataforma, RestaurantePlataforma } from "./tipos-plataforma";

interface Linha { slug: string; nome: string; admin_email: string | null; pago_ate: string | null; bloqueado: boolean }

const mapear = (l: Linha): RestaurantePlataforma => ({
  slug: l.slug, nome: l.nome, adminEmail: l.admin_email, assinatura: { pagoAte: l.pago_ate, bloqueado: l.bloqueado },
});

/** Painel do dono: usa o cliente da pessoa logada; as funções do banco (0009) checam se ela é dona. */
export function criarPlataformaSupabase(db: SupabaseClient): RepositorioPlataforma {
  async function rpc<T>(nome: string, args?: object): Promise<T> {
    const { data, error } = await db.rpc(nome, args);
    if (error) throw new Error(error.message);
    return data as T;
  }
  return {
    souDono: () => rpc<boolean>("is_dono").catch(() => false),
    restaurantes: async () => (await rpc<Linha[]>("plataforma_restaurantes")).map(mapear),
    criarRestaurante: async (r, admin) => {
      await rpc("plataforma_criar_restaurante", { p_slug: r.slug, p_nome: r.nome, p_admin: admin.id, p_pago_ate: r.pagoAte });
    },
    atualizarAssinatura: async (slug, a) => {
      await rpc("plataforma_atualizar", { p_slug: slug, p_pago_ate: a.pagoAte, p_bloqueado: a.bloqueado });
    },
  };
}
