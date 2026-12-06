import { describe, expect, it } from "vitest";
import { gerarSenha } from "./senha";

describe("gerarSenha", () => {
  it("gera senhas de 12 caracteres fáceis de ditar e diferentes entre si", () => {
    const senhas = Array.from({ length: 50 }, gerarSenha);
    senhas.forEach((s) => expect(s).toMatch(/^[a-km-z2-9]{12}$/));
    expect(new Set(senhas).size).toBe(50);
  });
});
