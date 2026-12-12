import type { Categoria, Produto, ProdutoEditado } from "@/domain/tipos";
import type { Idioma } from "@/domain/idioma";
import type { FotoStatus } from "@/domain/status";
import type { TemaId } from "@/themes/tema";

export type { AdicionalEditado, ProdutoEditado } from "@/domain/tipos";

import type { AcessoEquipe, AreaEquipe } from "@/domain/acesso";

export interface ConfigRestaurante {
  taxaServico: number;
  observacoes: boolean;
  idiomas: Idioma[];
}

export interface Marca {
  nome: string;
  corDestaque?: string;
  logoUrl?: string;
  tema: TemaId;
  config: ConfigRestaurante;
}

export interface MembroEquipe extends AcessoEquipe {
  userId: string;
  email: string;
}

export interface DadosAdmin {
  restauranteId: string;
  slug: string;
  marca: Marca;
  categorias: Categoria[];
  produtos: Produto[];
  mesas: number;
  equipe: MembroEquipe[];
  status: FotoStatus[];
}

/** O que o administrador do restaurante pode fazer. As regras ficam em supabase/migrations/0006. */
export interface RepositorioAdmin {
  dadosAdmin(slug: string): Promise<DadosAdmin>;
  salvarCategoria(slug: string, id: string | null, nome: string): Promise<string>;
  excluirCategoria(id: string): Promise<void>;
  salvarProduto(slug: string, produto: ProdutoEditado): Promise<string>;
  excluirProduto(id: string): Promise<void>;
  salvarMarca(slug: string, marca: Marca): Promise<void>;
  definirMesas(slug: string, total: number): Promise<void>;
  adicionarMembro(slug: string, usuario: { id: string; email: string }, areas: AreaEquipe[]): Promise<void>;
  removerMembro(slug: string, userId: string): Promise<void>;
  enviarFoto(restauranteId: string, foto: Blob): Promise<string>;
  /** Regras em supabase/migrations/0017: até 5 fotos, legenda de até 120 letras, 24 h no ar. */
  postarStatus(slug: string, foto: { fotoUrl: string; legenda?: string }): Promise<void>;
  removerStatus(id: string): Promise<void>;
}
