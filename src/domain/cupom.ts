/** Cupom para impressora térmica, descrito em linhas. O mesmo cupom vira texto (navegador) ou bytes ESC/POS. */
export type Largura = 58 | 80;
/** Caracteres por linha na fonte padrão (12×24) das impressoras de 58 e 80 mm. */
export const COLUNAS: Record<Largura, number> = { 58: 32, 80: 48 };

export type LinhaCupom =
  | { tipo: "titulo"; texto: string } // centralizado, negrito e com altura dupla
  | { tipo: "centro"; texto: string }
  | { tipo: "texto"; texto: string; negrito?: boolean; recuo?: number }
  | { tipo: "valor"; rotulo: string; valor: string; negrito?: boolean }
  | { tipo: "separador" }
  | { tipo: "espaco" };

/** Tira acentos e símbolos que muitas térmicas não têm na tabela padrão (ex.: "Açaí" → "Acai"). */
export function paraAscii(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[  ]/g, " ")
    .replace(/[×]/g, "x").replace(/[·•]/g, "-").replace(/[–—]/g, "-").replace(/[^\x20-\x7e]/g, "");
}

/** Quebra o texto em linhas de até `colunas` caracteres, sem cortar palavras quando dá. */
export function quebrar(texto: string, colunas: number): string[] {
  const linhas: string[] = [];
  let atual = "";
  for (const palavra of paraAscii(texto).split(" ").filter(Boolean)) {
    for (let p = palavra; p; p = p.slice(colunas)) {
      const pedaco = p.slice(0, colunas);
      if (!atual) atual = pedaco;
      else if (atual.length + 1 + pedaco.length <= colunas) atual += ` ${pedaco}`;
      else { linhas.push(atual); atual = pedaco; }
    }
  }
  return linhas.length || atual ? [...linhas, atual].filter((l, i, t) => l || i < t.length - 1) : [""];
}

const centralizar = (t: string, colunas: number) => t.padStart(Math.floor((colunas + t.length) / 2)).padEnd(colunas).trimEnd();

/** Rótulo à esquerda e valor à direita, na mesma linha (o rótulo quebra se for longo). */
function linhaValor(rotulo: string, valor: string, colunas: number): string[] {
  const v = paraAscii(valor);
  const partes = quebrar(rotulo, colunas);
  const ultima = partes.at(-1)!;
  if (ultima.length + 1 + v.length > colunas) return [...partes, v.padStart(colunas)];
  return [...partes.slice(0, -1), ultima + " ".repeat(colunas - ultima.length - v.length) + v];
}

/** Cada linha do cupom em texto puro de largura fixa (o que sai no papel). */
export function textoDaLinha(linha: LinhaCupom, colunas: number): string[] {
  switch (linha.tipo) {
    case "titulo":
    case "centro": return quebrar(linha.texto, colunas).map((t) => centralizar(t, colunas));
    case "texto": {
      const recuo = " ".repeat(linha.recuo ?? 0);
      return quebrar(linha.texto, colunas - recuo.length).map((t) => recuo + t);
    }
    case "valor": return linhaValor(linha.rotulo, linha.valor, colunas);
    case "separador": return ["-".repeat(colunas)];
    case "espaco": return [""];
  }
}

export const textoDoCupom = (linhas: LinhaCupom[], colunas: number): string[] => linhas.flatMap((l) => textoDaLinha(l, colunas));
