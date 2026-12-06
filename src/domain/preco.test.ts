import { describe, expect, it } from "vitest";
import { lerPreco, precoParaCampo } from "./preco";

describe("lerPreco", () => {
  it.each([
    ["34,90", 3490], ["34.90", 3490], ["R$ 1.234,50", 123450], ["12", 1200], ["0", 0], ["7,5", 750], [" 3,05 ", 305],
  ])("%s vira %i centavos", (texto, centavos) => expect(lerPreco(texto)).toBe(centavos));

  it.each(["", "abc", "-5", "1,234", "12,3,4", "100001"])("rejeita %s", (texto) => expect(lerPreco(texto)).toBeNull());
});

describe("precoParaCampo", () => {
  it("formata centavos para edição", () => {
    expect(precoParaCampo(3490)).toBe("34,90");
    expect(precoParaCampo(5)).toBe("0,05");
    expect(precoParaCampo(123450)).toBe("1234,50");
  });
});
