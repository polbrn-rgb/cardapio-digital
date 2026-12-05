import type { Produto } from "./tipos";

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
