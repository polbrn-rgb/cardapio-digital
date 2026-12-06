import { lerPreco, precoParaCampo } from "./preco";
import type { Produto, ProdutoEditado } from "./tipos";

/** O formulário do admin trabalha com textos; os preços viram centavos só ao salvar. */
export interface RascunhoProduto {
  id?: string;
  categoriaId: string;
  nome: string;
  descricao: string;
  preco: string;
  fotoUrl?: string;
  ativo: boolean;
  adicionais: { id?: string; nome: string; preco: string; grupo?: string }[];
}

export function rascunhoDe(produto: Produto | undefined, categoriaId: string): RascunhoProduto {
  if (!produto) return { categoriaId, nome: "", descricao: "", preco: "", ativo: true, adicionais: [] };
  return {
    id: produto.id, categoriaId: produto.categoriaId, nome: produto.nome, descricao: produto.descricao ?? "",
    preco: precoParaCampo(produto.precoCentavos), fotoUrl: produto.fotoUrl, ativo: produto.ativo,
    adicionais: (produto.adicionais ?? []).map((a) => ({ id: a.id, nome: a.nome, preco: precoParaCampo(a.precoCentavos), ...(a.grupo && { grupo: a.grupo }) })),
  };
}

type Validado = { ok: true; produto: ProdutoEditado } | { ok: false; erro: string };

export function validarRascunho(r: RascunhoProduto): Validado {
  const nome = r.nome.trim();
  if (!nome) return { ok: false, erro: "Dê um nome ao produto." };
  const precoCentavos = lerPreco(r.preco);
  if (precoCentavos === null) return { ok: false, erro: "Preço inválido. Ex.: 34,90" };
  const adicionais: ProdutoEditado["adicionais"] = [];
  for (const a of r.adicionais.filter((x) => x.nome.trim())) {
    const preco = lerPreco(a.preco || "0");
    if (preco === null) return { ok: false, erro: `Preço inválido no adicional ${a.nome.trim()}.` };
    adicionais.push({ ...(a.id && { id: a.id }), nome: a.nome.trim(), precoCentavos: preco, ...(a.grupo?.trim() && { grupo: a.grupo.trim() }) });
  }
  return { ok: true, produto: {
    ...(r.id && { id: r.id }), categoriaId: r.categoriaId, nome, descricao: r.descricao.trim() || undefined,
    precoCentavos, fotoUrl: r.fotoUrl, ativo: r.ativo, adicionais,
  } };
}
