import { describe, expect, it } from "vitest";
import { calcularTaxaServico } from "./taxa-servico";

describe("calcularTaxaServico", () => {
  it("calcula 10% do subtotal", () => {
    expect(calcularTaxaServico(10000, 10)).toBe(1000);
  });

  it("arredonda para o centavo mais próximo", () => {
    expect(calcularTaxaServico(1995, 10)).toBe(200); // 199,5 → 200
  });

  it("taxa zero quando desligada", () => {
    expect(calcularTaxaServico(10000, 0)).toBe(0);
  });

  it("rejeita percentual fora de 0 a 100", () => {
    expect(() => calcularTaxaServico(1000, -1)).toThrow("percentual");
    expect(() => calcularTaxaServico(1000, 101)).toThrow("percentual");
  });
});
