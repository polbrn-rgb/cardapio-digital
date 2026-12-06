export const IDIOMAS = ["pt", "en", "es"] as const;
export type Idioma = (typeof IDIOMAS)[number];

const conhecido = (x: unknown): x is Idioma => IDIOMAS.includes(x as Idioma);

/** Lista oferecida pelo restaurante, limpa e na ordem PT, EN, ES. O português está sempre lá. */
export function idiomasValidos(lista: readonly unknown[] | undefined): Idioma[] {
  return IDIOMAS.filter((i) => i === "pt" || (lista ?? []).includes(i));
}

/** Idioma do cliente: o que ele escolheu neste celular, senão o do aparelho, senão português. */
export function escolherIdioma(salvo: string | null, doAparelho: readonly string[], oferecidos: Idioma[]): Idioma {
  if (conhecido(salvo) && oferecidos.includes(salvo)) return salvo;
  for (const l of doAparelho) {
    const base = l.slice(0, 2).toLowerCase();
    if (conhecido(base) && oferecidos.includes(base)) return base;
  }
  return "pt";
}
