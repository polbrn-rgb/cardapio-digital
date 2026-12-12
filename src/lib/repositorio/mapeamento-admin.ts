import { mapearProduto, type LinhaProduto } from "./mapeamento";
import { idiomasValidos } from "@/domain/idioma";
import { temaPorId } from "@/themes";
import type { AreaEquipe, Papel } from "@/domain/acesso";
import type { DadosAdmin, ProdutoEditado } from "./tipos-admin";

interface RespostaAdmin {
  restaurante: { id: string; slug: string; nome: string; tema: string; cor_destaque: string | null; logo_url: string | null;
    config: { taxa_servico?: number; observacoes?: boolean; idiomas?: string[] } };
  categorias: { id: string; nome: string }[];
  produtos: (Omit<LinhaProduto, "addons"> & { adicionais: LinhaProduto["addons"] })[];
  mesas: number;
  equipe: { user_id: string; email: string; papel: Papel; areas: AreaEquipe[] }[];
}

export function mapearDadosAdmin(r: RespostaAdmin): DadosAdmin {
  const { restaurante: rest } = r;
  return {
    restauranteId: rest.id, slug: rest.slug,
    marca: {
      nome: rest.nome, tema: temaPorId(rest.tema).id, corDestaque: rest.cor_destaque ?? undefined, logoUrl: rest.logo_url ?? undefined,
      config: { taxaServico: Number(rest.config.taxa_servico ?? 0), observacoes: rest.config.observacoes ?? true, idiomas: idiomasValidos(rest.config.idiomas) },
    },
    categorias: r.categorias,
    produtos: r.produtos.map(({ adicionais, ...p }) => mapearProduto({ ...p, addons: adicionais })),
    mesas: Number(r.mesas),
    equipe: r.equipe.map((m) => ({ userId: m.user_id, email: m.email, papel: m.papel, areas: m.areas ?? [] })),
    status: [], // vem de status_fotos, buscado à parte (supabase-admin)
  };
}

export function produtoParaBanco(p: ProdutoEditado) {
  return {
    id: p.id ?? null, categoria_id: p.categoriaId, nome: p.nome, descricao: p.descricao ?? null,
    preco_centavos: p.precoCentavos, foto_url: p.fotoUrl ?? null, ativo: p.ativo,
    adicionais: p.adicionais.map((a) => ({ id: a.id ?? null, nome: a.nome, preco_centavos: a.precoCentavos, grupo: a.grupo ?? null, sabor: !!a.sabor, esgotado: !!a.esgotado })),
    max_sabores: p.maxSabores ?? 1,
  };
}
