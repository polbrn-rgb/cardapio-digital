import type { Adicional, Produto } from "./tipos";

/** Sabores: escolha obrigatória de 1 até `maxSabores` (padrão 1). Sabor esgotado não pode ser escolhido. */
export const saboresDe = (adicionais: Adicional[] = []) => adicionais.filter((a) => a.sabor);

export function faltaSabor(produto: Pick<Produto, "adicionais" | "maxSabores">, escolhidos: string[]): boolean {
  const sabores = saboresDe(produto.adicionais);
  if (!sabores.length) return false;
  const marcados = sabores.filter((s) => escolhidos.includes(s.id));
  return marcados.length < 1 || marcados.length > (produto.maxSabores ?? 1) || marcados.some((s) => s.esgotado);
}

/** Com mais de um sabor, vale o preço do mais caro: os outros sabores saem com extra zero. */
export function cobrarSabores(adicionais: Adicional[]): Adicional[] {
  const maisCaro = saboresDe(adicionais).reduce<Adicional | undefined>((m, s) => (!m || s.precoCentavos > m.precoCentavos ? s : m), undefined);
  return adicionais.map((a) => (a.sabor && a !== maisCaro ? { ...a, precoCentavos: 0 } : a));
}
