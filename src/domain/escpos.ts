import { textoDaLinha, type LinhaCupom } from "./cupom";

/** Comandos ESC/POS (Epson, Elgin, Bematech, Daruma, Tanca, Knup e as genéricas de 58/80 mm). */
const ESC = 0x1b;
const GS = 0x1d;
const LF = 0x0a;
export const CMD = {
  iniciar: [ESC, 0x40],
  negrito: (ligar: boolean) => [ESC, 0x45, ligar ? 1 : 0],
  alturaDupla: (ligar: boolean) => [GS, 0x21, ligar ? 0x01 : 0x00],
  /** Avança o papel e corta (as que não têm guilhotina ignoram). */
  cortar: [ESC, 0x64, 4, GS, 0x56, 0x42, 0x00],
  /** Pulso no pino 2 do conector da gaveta (RJ11 da impressora). */
  abrirGaveta: [ESC, 0x70, 0x00, 0x19, 0xfa],
} as const;

export interface OpcoesEscPos { cortar?: boolean; abrirGaveta?: boolean }

function bytesDaLinha(linha: LinhaCupom, colunas: number): number[] {
  const titulo = linha.tipo === "titulo";
  const negrito = titulo || ("negrito" in linha && Boolean(linha.negrito));
  const texto = textoDaLinha(linha, colunas).flatMap((t) => [...t].map((c) => c.charCodeAt(0)).concat(LF));
  if (!negrito) return texto;
  return [...CMD.negrito(true), ...(titulo ? CMD.alturaDupla(true) : []), ...texto, ...(titulo ? CMD.alturaDupla(false) : []), ...CMD.negrito(false)];
}

/** Transforma o cupom nos bytes que vão direto para a impressora. */
export function codificarEscPos(linhas: LinhaCupom[], colunas: number, opcoes: OpcoesEscPos = {}): Uint8Array {
  return Uint8Array.from([
    ...CMD.iniciar,
    ...(opcoes.abrirGaveta ? CMD.abrirGaveta : []),
    ...linhas.flatMap((l) => bytesDaLinha(l, colunas)),
    ...(opcoes.cortar === false ? [LF, LF, LF] : CMD.cortar),
  ]);
}

/** Pedaços menores para o Bluetooth, que aceita poucos bytes por envio. */
export function emPedacos(bytes: Uint8Array, tamanho: number): Uint8Array[] {
  const pedacos: Uint8Array[] = [];
  for (let i = 0; i < bytes.length; i += tamanho) pedacos.push(bytes.subarray(i, i + tamanho));
  return pedacos;
}
