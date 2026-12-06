import { cobrarSabores, faltaSabor, saboresDe } from "./sabores";
import type { Adicional, Produto } from "./tipos";

/**
 * Sabores dentro do combo: a opção que cita pelo nome um produto com sabores (ex.: "Jarra de suco natural" → "Suco Natural")
 * pede o sabor desse produto, com as mesmas regras dele. Mesma regra no banco (supabase/migrations/0013).
 */
const normal = (s: string) => s.trim().toLowerCase();

export function produtoDaOpcao(opcao: Pick<Adicional, "nome">, produtos: Produto[]): Produto | undefined {
  const nome = normal(opcao.nome);
  return produtos
    .filter((p) => saboresDe(p.adicionais).length && nome.includes(normal(p.nome)))
    .sort((a, b) => normal(b.nome).length - normal(a.nome).length)[0];
}

/** Produto com sabores ligado a uma opção do combo (nunca o próprio combo). */
export function produtoLigado(combo: Produto, opcaoId: string, produtos: Produto[]): Produto | undefined {
  const opcao = combo.adicionais?.find((a) => a.id === opcaoId && a.grupo);
  return opcao && produtoDaOpcao(opcao, produtos.filter((p) => p.id !== combo.id));
}

/** Produtos com sabores ligados às opções escolhidas do combo, sem repetir. */
export function produtosLigados(combo: Produto, escolhidos: string[], produtos: Produto[]): Produto[] {
  const ligados = escolhidos.map((id) => produtoLigado(combo, id, produtos)).filter((p): p is Produto => !!p);
  return ligados.filter((p, i) => ligados.findIndex((x) => x.id === p.id) === i);
}

/** Nomes dos produtos ligados cujo sabor ainda falta escolher. */
export const faltaSaborCombo = (combo: Produto, escolhidos: string[], produtos: Produto[]) =>
  produtosLigados(combo, escolhidos, produtos).filter((p) => faltaSabor(p, escolhidos)).map((p) => p.nome);

/** Adicionais do item já cobrados: os do produto e, depois, os sabores das opções escolhidas do combo. */
export function adicionaisDoItem(produto: Produto, escolhidos: string[], produtos: Produto[]): Adicional[] {
  const proprios = cobrarSabores((produto.adicionais ?? []).filter((a) => escolhidos.includes(a.id)));
  const ligados = produtosLigados(produto, escolhidos, produtos)
    .flatMap((p) => cobrarSabores(saboresDe(p.adicionais).filter((s) => escolhidos.includes(s.id))));
  return [...proprios, ...ligados];
}
