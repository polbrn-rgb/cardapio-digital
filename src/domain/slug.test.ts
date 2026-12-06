import { describe, expect, it } from "vitest";
import { slugValido, sugerirSlug } from "./slug";

describe("sugerirSlug", () => {
  it("vira o nome em endereço: minúsculas, sem acento, com hífen", () => {
    expect(sugerirSlug("Pizzaria São João")).toBe("pizzaria-sao-joao");
    expect(sugerirSlug("  Bar & Grill  do Zé!! ")).toBe("bar-grill-do-ze");
  });

  it("corta em 40 caracteres sem deixar hífen no fim", () => {
    const slug = sugerirSlug("Restaurante ".repeat(5));
    expect(slug.length).toBeLessThanOrEqual(40);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("slugValido", () => {
  it("aceita o mesmo formato que o banco", () => {
    expect(slugValido("bar-do-ze")).toBe(true);
    expect(slugValido("a")).toBe(false);
    expect(slugValido("Bar")).toBe(false);
    expect(slugValido("bar do ze")).toBe(false);
  });
});
