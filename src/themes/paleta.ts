type Rgb = [number, number, number];

const rgb = (c: string): Rgb => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as Rgb;
const hex = (v: Rgb) => `#${v.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

/** Mistura duas cores #RRGGBB: t=0 devolve `a`, t=1 devolve `b`. */
export function misturar(a: string, b: string, t: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return hex(x.map((v, i) => v + (y[i] - v) * t) as Rgb);
}

/** Luminância relativa (WCAG) de uma cor #RRGGBB, de 0 (preto) a 1 (branco). */
export function luminancia(cor: string): number {
  const [r, g, b] = rgb(cor).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste WCAG entre duas cores (de 1 a 21). */
export function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (claro + 0.05) / (escuro + 0.05);
}

export interface PaletaMarca {
  /** A cor da marca, ajustada só o necessário para ler bem como texto. */
  texto: string;
  /** Fundo do tema com um toque da marca: abas e áreas suaves. */
  suave: string;
  /** Linhas e bordas do tema com um toque da marca. */
  linha: string;
}

/** Combina a cor da marca com as cores do tema: tudo derivado dela, sempre legível (AA). */
export function paletaDaMarca({ destaque, fundo, texto }: { destaque: string; fundo: string; texto: string }): PaletaMarca {
  const suave = misturar(fundo, destaque, 0.14);
  const legivel = (c: string) => contraste(c, fundo) >= 4.5 && contraste(c, suave) >= 4.5;
  let marca = destaque;
  // Aproxima a marca da cor do texto do tema, de pouco em pouco, até ficar legível.
  for (let passo = 1; passo <= 20 && !legivel(marca); passo++) marca = misturar(destaque, texto, passo / 20);
  return { texto: marca, suave, linha: misturar(fundo, destaque, 0.35) };
}
