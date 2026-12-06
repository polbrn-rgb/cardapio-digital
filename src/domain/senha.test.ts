import { describe, expect, it } from "vitest";
import { validarNovaSenha } from "./senha";

describe("validarNovaSenha", () => {
  it("aceita senha de 8 a 72 caracteres repetida igual", () => {
    expect(validarNovaSenha("cozinha2027", "cozinha2027")).toBeNull();
  });

  it("explica o que está errado", () => {
    expect(validarNovaSenha("curta1", "curta1")).toBe("A senha precisa ter pelo menos 8 caracteres.");
    expect(validarNovaSenha("x".repeat(73), "x".repeat(73))).toBe("A senha pode ter no máximo 72 caracteres.");
    expect(validarNovaSenha("cozinha2027", "cozinha2028")).toBe("As duas senhas não são iguais.");
    expect(validarNovaSenha("12345678", "12345678")).toBe("Use letras e números, não só números.");
  });
});
