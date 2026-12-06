import { describe, expect, it } from "vitest";
import { CMD, codificarEscPos, emPedacos } from "./escpos";

const ascii = (t: string) => [...t].map((c) => c.charCodeAt(0));
const LF = 0x0a;

describe("codificarEscPos", () => {
  it("inicia a impressora, escreve o texto sem acento e corta o papel", () => {
    const bytes = [...codificarEscPos([{ tipo: "texto", texto: "Açaí" }], 32)];
    expect(bytes).toEqual([...CMD.iniciar, ...ascii("Acai"), LF, ...CMD.cortar]);
  });
  it("título sai em negrito e com altura dupla, e volta ao normal", () => {
    const bytes = [...codificarEscPos([{ tipo: "titulo", texto: "Mesa 4" }], 10, { cortar: false })];
    expect(bytes).toEqual([
      ...CMD.iniciar, ...CMD.negrito(true), ...CMD.alturaDupla(true), ...ascii("  Mesa 4"), LF,
      ...CMD.alturaDupla(false), ...CMD.negrito(false), LF, LF, LF,
    ]);
  });
  it("abre a gaveta de dinheiro logo no começo", () => {
    const bytes = [...codificarEscPos([], 32, { abrirGaveta: true })];
    expect(bytes.slice(0, 7)).toEqual([...CMD.iniciar, ...CMD.abrirGaveta]);
  });
  it("todos os bytes de texto são ASCII imprimível", () => {
    const bytes = codificarEscPos([{ tipo: "valor", rotulo: "Limonada suíça", valor: "R$ 12,90" }], 32, { cortar: false });
    const texto = [...bytes.slice(2, -3)].filter((b) => b !== LF);
    expect(texto.every((b) => b >= 0x20 && b <= 0x7e)).toBe(true);
  });
});

describe("emPedacos", () => {
  it("divide os bytes sem perder nada", () => {
    const partes = emPedacos(Uint8Array.from([1, 2, 3, 4, 5]), 2);
    expect(partes.map((p) => [...p])).toEqual([[1, 2], [3, 4], [5]]);
  });
});
