import { describe, expect, it } from "vitest";
import { formatarMoeda } from "./moeda";

const semEspacoEspecial = (s: string) => s.replace(/\s/g, " ");

describe("formatarMoeda", () => {
  it("formata centavos em reais", () => {
    expect(semEspacoEspecial(formatarMoeda(1990))).toBe("R$ 19,90");
  });

  it("formata zero", () => {
    expect(semEspacoEspecial(formatarMoeda(0))).toBe("R$ 0,00");
  });

  it("usa separador de milhar", () => {
    expect(semEspacoEspecial(formatarMoeda(123456))).toBe("R$ 1.234,56");
  });

  it("rejeita valores que não são inteiros", () => {
    expect(() => formatarMoeda(10.5)).toThrow("centavos");
  });
});
