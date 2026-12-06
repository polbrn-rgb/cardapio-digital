import { lerPreco, precoParaCampo } from "./preco";
import type { AdicionalEditado, Centavos, Produto } from "./tipos";

/** Sabores como o admin edita: preço final de cada sabor (só com `porSabor`) e quantos o cliente pode escolher. */
export interface RascunhoSabores {
  porSabor: boolean;
  maximo: string;
  lista: { id?: string; nome: string; preco: string; esgotado: boolean }[];
}

export function rascunhoSabores(produto: Pick<Produto, "precoCentavos" | "adicionais" | "maxSabores"> | undefined): RascunhoSabores {
  const sabores = (produto?.adicionais ?? []).filter((a) => a.sabor);
  return {
    porSabor: sabores.some((s) => s.precoCentavos > 0),
    maximo: String(produto?.maxSabores ?? 1),
    lista: sabores.map((s) => ({ id: s.id, nome: s.nome, preco: precoParaCampo((produto?.precoCentavos ?? 0) + s.precoCentavos), esgotado: !!s.esgotado })),
  };
}

type Validado = { ok: true; precoCentavos: Centavos; maxSabores: number; sabores: AdicionalEditado[] } | { ok: false; erro: string };

/** No banco, cada sabor guarda o extra sobre o preço do produto; com preço por sabor, o produto passa a custar o menor deles. */
export function validarSabores(r: RascunhoSabores, precoProduto: Centavos | null): Validado {
  const lista = r.lista.filter((s) => s.nome.trim());
  const precos = lista.map((s) => (r.porSabor ? lerPreco(s.preco) : precoProduto));
  const invalido = r.porSabor ? lista.find((_, i) => precos[i] === null) : undefined;
  if (invalido) return { ok: false, erro: `Preço inválido no sabor ${invalido.nome.trim()}.` };
  const base = r.porSabor && lista.length ? Math.min(...(precos as Centavos[])) : precoProduto;
  if (base === null) return { ok: false, erro: "Preço inválido. Ex.: 34,90" };
  const maximo = lista.length ? Number(r.maximo) : 1;
  if (!Number.isInteger(maximo) || maximo < 1 || maximo > lista.length && lista.length > 0) {
    return { ok: false, erro: `O cliente pode escolher de 1 a ${lista.length} sabores.` };
  }
  const sabores = lista.map((s, i) => ({
    ...(s.id && { id: s.id }), nome: s.nome.trim(), precoCentavos: (precos[i] as Centavos) - base, sabor: true, ...(s.esgotado && { esgotado: true }),
  }));
  return { ok: true, precoCentavos: base, maxSabores: maximo, sabores };
}
