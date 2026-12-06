import { describe, expect, it } from "vitest";
import { medidasReduzidas } from "./imagem";

describe("medidasReduzidas", () => {
  it("reduz o lado maior para o limite mantendo a proporção", () => {
    expect(medidasReduzidas(4000, 3000, 800)).toEqual({ largura: 800, altura: 600 });
    expect(medidasReduzidas(1000, 2000, 800)).toEqual({ largura: 400, altura: 800 });
  });
  it("não amplia imagens pequenas", () => {
    expect(medidasReduzidas(500, 300, 800)).toEqual({ largura: 500, altura: 300 });
  });
  it("arredonda para pixels inteiros", () => {
    expect(medidasReduzidas(1001, 333, 800)).toEqual({ largura: 800, altura: 266 });
  });
});
