import type { Categoria, Produto } from "./tipos";

interface Filtro {
  categoriaId: string;
  busca?: string;
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** Com busca, procura em todas as categorias; sem busca, mostra a categoria ativa. */
export function filtrarProdutos(produtos: Produto[], { categoriaId, busca = "" }: Filtro): Produto[] {
  const termo = normalizar(busca);
  const ativos = produtos.filter((p) => p.ativo);
  if (termo) return ativos.filter((p) => normalizar(p.nome).includes(termo));
  return ativos.filter((p) => p.categoriaId === categoriaId);
}

export interface Secao {
  categoria: Categoria;
  produtos: Produto[];
}

/** Cardápio contínuo: uma seção por categoria (só as que têm produto ativo), na ordem das categorias. */
export function secoesDoCardapio(categorias: Categoria[], produtos: Produto[]): Secao[] {
  return categorias
    .map((categoria) => ({ categoria, produtos: produtos.filter((p) => p.ativo && p.categoriaId === categoria.id) }))
    .filter((s) => s.produtos.length > 0);
}

/** Categoria sendo lida: a última seção cujo topo já alcançou a linha de leitura (ou a primeira). */
export function categoriaVisivel(topos: { id: string; topo: number }[], linha: number): string {
  let atual = topos[0]?.id ?? "";
  for (const { id, topo } of topos) if (topo <= linha) atual = id;
  return atual;
}
