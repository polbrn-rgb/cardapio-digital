import { describe, expect, it } from "vitest";
import { contrasteSuficiente, nivelCorrecao, normalizarOpcoesQr, OPCOES_QR_PADRAO, PNG_A6 } from "./qr";

describe("normalizarOpcoesQr", () => {
  it("usa o padrão quando não há nada salvo", () => {
    expect(normalizarOpcoesQr(undefined)).toEqual(OPCOES_QR_PADRAO);
    expect(OPCOES_QR_PADRAO).toMatchObject({ tamanho: "mesa", logo: false });
  });
  it("aceita as escolhas válidas", () => {
    const r = normalizarOpcoesQr({ tamanho: "a6", corModulos: "#1a2b3c", corFundo: "#ffffff", logo: true, legenda: "Peça aqui" });
    expect(r).toEqual({ tamanho: "a6", corModulos: "#1a2b3c", corFundo: "#ffffff", logo: true, legenda: "Peça aqui" });
  });
  it("troca valores inválidos pelo padrão, campo a campo", () => {
    const r = normalizarOpcoesQr({ tamanho: "gigante", corModulos: "vermelho", corFundo: "#fff", logo: "sim", legenda: 42 });
    expect(r).toEqual(OPCOES_QR_PADRAO);
  });
  it("apara a legenda e limita a 60 caracteres", () => {
    expect(normalizarOpcoesQr({ legenda: `  ${"a".repeat(80)}  ` }).legenda).toHaveLength(60);
  });
  it("volta ao padrão se as cores não tiverem contraste para a câmera ler", () => {
    const r = normalizarOpcoesQr({ corModulos: "#cccccc", corFundo: "#ffffff" });
    expect([r.corModulos, r.corFundo]).toEqual([OPCOES_QR_PADRAO.corModulos, OPCOES_QR_PADRAO.corFundo]);
  });
});

describe("contrasteSuficiente", () => {
  it("preto no branco lê bem", () => expect(contrasteSuficiente("#000000", "#ffffff")).toBe(true));
  it("cinza claro no branco não lê", () => expect(contrasteSuficiente("#bbbbbb", "#ffffff")).toBe(false));
  it("cores invertidas (módulos mais claros que o fundo) não leem em vários celulares", () => {
    expect(contrasteSuficiente("#ffffff", "#000000")).toBe(false);
  });
});

describe("nivelCorrecao", () => {
  it("com logo no centro usa correção alta (H); sem logo, média (M)", () => {
    expect(nivelCorrecao(true)).toBe("H");
    expect(nivelCorrecao(false)).toBe("M");
  });
});

describe("PNG_A6", () => {
  it("10x15 cm a 300 dpi", () => expect(PNG_A6).toEqual({ largura: 1181, altura: 1772 }));
});
