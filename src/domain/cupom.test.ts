import { describe, expect, it } from "vitest";
import { COLUNAS, paraAscii, quebrar, textoDoCupom } from "./cupom";

describe("paraAscii", () => {
  it("tira acentos e troca símbolos", () => {
    expect(paraAscii("Açaí · Limonada suíça 2× R$ 10,00")).toBe("Acai - Limonada suica 2x R$ 10,00");
  });
});

describe("quebrar", () => {
  it("quebra por palavra", () => {
    expect(quebrar("Hambúrguer artesanal com bacon", 12)).toEqual(["Hamburguer", "artesanal", "com bacon"]);
  });
  it("corta palavra maior que a linha", () => {
    expect(quebrar("abcdefghij", 4)).toEqual(["abcd", "efgh", "ij"]);
  });
  it("texto vazio vira uma linha vazia", () => {
    expect(quebrar("", 10)).toEqual([""]);
  });
});

describe("textoDoCupom", () => {
  it("58 mm tem 32 colunas e 80 mm tem 48", () => {
    expect(COLUNAS).toEqual({ 58: 32, 80: 48 });
  });
  it("valor fica alinhado à direita e nenhuma linha passa da largura", () => {
    const linhas = textoDoCupom([
      { tipo: "titulo", texto: "Bistrô" },
      { tipo: "separador" },
      { tipo: "valor", rotulo: "2x Suco de laranja natural com gelo", valor: "R$ 23,80" },
      { tipo: "texto", texto: "+ Gelo", recuo: 3 },
      { tipo: "valor", rotulo: "Total", valor: "R$ 9,00" },
    ], 20);
    expect(linhas).toEqual([
      "       Bistro",
      "-".repeat(20),
      "2x Suco de laranja",
      "natural com gelo",
      "            R$ 23,80",
      "   + Gelo",
      "Total        R$ 9,00",
    ]);
    expect(linhas.every((l) => l.length <= 20)).toBe(true);
  });
});
