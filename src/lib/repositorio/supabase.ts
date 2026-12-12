import { createClient } from "@supabase/supabase-js";
import { idiomasValidos } from "@/domain/idioma";
import { temaPorId } from "@/themes";
import { statusAtivos } from "@/domain/status";
import { mapearConta, mapearProduto, mapearStatus, type LinhaProduto, type LinhaStatus } from "./mapeamento";
import type { Acesso, Repositorio } from "./tipos";

/** Repositório real. As regras de negócio ficam nas funções do banco (supabase/migrations/0003). */
export function criarRepositorioSupabase(url: string, chavePublica: string): Repositorio {
  const db = createClient(url, chavePublica, { auth: { persistSession: false } });
  const base = ({ slug, mesa, dispositivo }: Acesso) => ({ p_slug: slug, p_mesa: mesa, p_device: dispositivo });

  async function rpc<T>(nome: string, args: object): Promise<T> {
    const { data, error } = await db.rpc(nome, args);
    if (error) throw new Error(error.message);
    return data as T;
  }

  return {
    async carregarCardapio(slug, mesa) {
      const { data: r } = await db.from("restaurants").select("id, slug, nome, tema, cor_destaque, logo_url, config, pago_ate, bloqueado, tables!inner(numero)")
        .eq("slug", slug).eq("tables.numero", mesa).maybeSingle();
      if (!r) return null;
      const config = (r.config ?? {}) as { observacoes?: boolean; idiomas?: string[] };
      const [cats, prods, status] = await Promise.all([
        db.from("categories").select("id, nome").eq("restaurant_id", r.id).order("ordem"),
        db.from("products").select("id, category_id, nome, descricao, preco_centavos, foto_url, ativo, max_sabores, addons(id, nome, preco_centavos, grupo, sabor, esgotado)")
          .eq("restaurant_id", r.id).order("ordem"),
        db.from("status_fotos").select("id, foto_url, legenda, criado_em").eq("restaurant_id", r.id).order("criado_em"),
      ]);
      if (cats.error || prods.error) throw new Error("Não foi possível carregar o cardápio.");
      return {
        restaurante: {
          slug: r.slug, nome: r.nome, corDestaque: r.cor_destaque ?? undefined, logoUrl: r.logo_url ?? undefined,
          observacoes: config.observacoes ?? true, tema: temaPorId(r.tema).id, idiomas: idiomasValidos(config.idiomas),
          assinatura: { pagoAte: r.pago_ate ?? null, bloqueado: Boolean(r.bloqueado) },
        },
        mesa,
        categorias: cats.data, produtos: (prods.data as LinhaProduto[]).map(mapearProduto),
        // sem a migração 0017 (ou se falhar), o cardápio abre sem status
        status: status.error ? [] : statusAtivos(mapearStatus(status.data as LinhaStatus[]), new Date()),
      };
    },
    abrirMesa: async (acesso, nome) => { await rpc("abrir_mesa", { ...base(acesso), p_nome: nome }); },
    fazerPedido: async (acesso, itens) => {
      const p_itens = itens.map((i) => ({ produto_id: i.produtoId, qtd: i.qtd, adicionais: i.adicionais, obs: i.obs }));
      return (await rpc<{ status: "realizado" | "aguardando_confirmacao" }>("fazer_pedido", { ...base(acesso), p_itens })).status;
    },
    verConta: async (acesso) => mapearConta(await rpc("ver_conta", base(acesso))),
    criarAlerta: async (acesso, tipo) => { await rpc("criar_alerta", { ...base(acesso), p_tipo: tipo }); },
  };
}
