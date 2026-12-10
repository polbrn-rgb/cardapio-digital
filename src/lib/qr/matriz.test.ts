import { describe, expect, it } from "vitest";
import { caminhoSvg, matrizQr } from "./matriz";

const URL_MESA = "https://exemplo.com/r/demo/mesa/5";

describe("matrizQr", () => {
  it("gera uma matriz quadrada com o padrão de localização nos cantos", () => {
    const m = matrizQr(URL_MESA, false);
    expect(m.tamanho).toBeGreaterThanOrEqual(21);
    expect(m.escuro(0, 0)).toBe(true);
    expect(m.escuro(0, m.tamanho - 1)).toBe(true);
    expect(m.escuro(m.tamanho - 1, 0)).toBe(true);
  });
  it("com logo usa correção alta, que pede uma matriz do mesmo tamanho ou maior", () => {
    expect(matrizQr(URL_MESA, true).tamanho).toBeGreaterThanOrEqual(matrizQr(URL_MESA, false).tamanho);
  });
});

describe("caminhoSvg", () => {
  it("desenha um quadradinho por módulo escuro", () => {
    const m = matrizQr(URL_MESA, false);
    const escuros = Array.from({ length: m.tamanho }, (_, l) => Array.from({ length: m.tamanho }, (_, c) => m.escuro(l, c))).flat().filter(Boolean).length;
    expect(caminhoSvg(m).split("M").length - 1).toBe(escuros);
  });
});
