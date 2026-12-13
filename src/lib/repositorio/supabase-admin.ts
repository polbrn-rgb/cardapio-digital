import type { SupabaseClient } from "@supabase/supabase-js";
import { statusAtivos } from "@/domain/status";
import { mapearStatus, type LinhaStatus } from "./mapeamento";
import { mapearDadosAdmin, produtoParaBanco } from "./mapeamento-admin";
import type { RepositorioAdmin } from "./tipos-admin";

const EXTENSAO: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

/** Admin real: usa o cliente da pessoa logada; as funções do banco (0006) checam se ela é admin. */
export function criarAdminSupabase(db: SupabaseClient): RepositorioAdmin {
  async function rpc<T>(nome: string, args: object): Promise<T> {
    const { data, error } = await db.rpc(nome, args);
    if (error) throw new Error(error.message);
    return data as T;
  }
  return {
    async dadosAdmin(slug) {
      // as duas buscas vão juntas (antes o status esperava a outra terminar)
      const [resposta, { data, error }] = await Promise.all([
        rpc("admin_dados", { p_slug: slug }),
        db.from("status_fotos").select("id, foto_url, legenda, criado_em, restaurants!inner(slug)").eq("restaurants.slug", slug).order("criado_em"),
      ]);
      const dados = mapearDadosAdmin(resposta as Parameters<typeof mapearDadosAdmin>[0]);
      return { ...dados, status: error ? [] : statusAtivos(mapearStatus(data as LinhaStatus[]), new Date()) };
    },
    salvarCategoria: (slug, id, nome) => rpc<string>("salvar_categoria", { p_slug: slug, p_id: id, p_nome: nome }),
    excluirCategoria: async (id) => { await rpc("excluir_categoria", { p_id: id }); },
    salvarProduto: (slug, p) => rpc<string>("salvar_produto", { p_slug: slug, p: produtoParaBanco(p) }),
    excluirProduto: async (id) => { await rpc("excluir_produto", { p_id: id }); },
    salvarMarca: async (slug, m) => {
      const p = { nome: m.nome, tema: m.tema, cor_destaque: m.corDestaque ?? "", logo_url: m.logoUrl ?? "",
        config: { taxa_servico: m.config.taxaServico, observacoes: m.config.observacoes, idiomas: m.config.idiomas } };
      await rpc("salvar_restaurante", { p_slug: slug, p });
    },
    definirMesas: async (slug, total) => { await rpc("definir_mesas", { p_slug: slug, p_total: total }); },
    adicionarMembro: async (slug, u, areas) => { await rpc("adicionar_membro", { p_slug: slug, p_user: u.id, p_areas: areas }); },
    removerMembro: async (slug, userId) => { await rpc("remover_membro", { p_slug: slug, p_user: userId }); },
    postarStatus: async (slug, f) => { await rpc("postar_status", { p_slug: slug, p_foto_url: f.fotoUrl, p_legenda: f.legenda ?? null }); },
    removerStatus: async (id) => { await rpc("remover_status", { p_id: id }); },
    async enviarFoto(restauranteId, foto) {
      const caminho = `${restauranteId}/${crypto.randomUUID()}.${EXTENSAO[foto.type] ?? "webp"}`;
      const { error } = await db.storage.from("fotos").upload(caminho, foto, { contentType: foto.type, cacheControl: "31536000" });
      if (error) throw new Error("Não foi possível enviar a foto.");
      return db.storage.from("fotos").getPublicUrl(caminho).data.publicUrl;
    },
  };
}
