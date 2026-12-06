import { describe, expect, it } from "vitest";
import { validarNomeCliente } from "./cliente";

describe("validarNomeCliente", () => {
  it("aceita e limpa espaços extras", () => {
    expect(validarNomeCliente("  Ana   Paula ")).toEqual({ ok: true, nome: "Ana Paula" });
  });

  it("recusa nome vazio", () => {
    expect(validarNomeCliente("   ")).toEqual({ ok: false, erro: "Digite seu nome.", codigo: "vazio" });
  });

  it("recusa nome com menos de 2 letras", () => {
    expect(validarNomeCliente("A").ok).toBe(false);
  });

  it("recusa nome com mais de 40 caracteres", () => {
    expect(validarNomeCliente("a".repeat(41)).ok).toBe(false);
  });
});
