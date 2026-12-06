import { describe, expect, it } from "vitest";
import { escolherIdioma, idiomasValidos } from "./idioma";

describe("escolherIdioma", () => {
  const todos = ["pt", "en", "es"] as const;
  it("respeita a escolha salva no celular, se o restaurante oferece", () => {
    expect(escolherIdioma("es", ["en-US"], [...todos])).toBe("es");
    expect(escolherIdioma("es", ["en-US"], ["pt", "en"])).toBe("en");
  });
  it("senão, usa o idioma do celular", () => {
    expect(escolherIdioma(null, ["en-US", "pt-BR"], [...todos])).toBe("en");
    expect(escolherIdioma(null, ["es-AR"], [...todos])).toBe("es");
    expect(escolherIdioma(null, ["fr-FR", "es"], [...todos])).toBe("es");
  });
  it("cai no português quando nada combina", () => {
    expect(escolherIdioma(null, ["fr-FR"], [...todos])).toBe("pt");
    expect(escolherIdioma(null, ["en-US"], ["pt"])).toBe("pt");
  });
});

describe("idiomasValidos", () => {
  it("sempre inclui o português e ignora o que não existe", () => {
    expect(idiomasValidos(["en", "xx", "en"])).toEqual(["pt", "en"]);
    expect(idiomasValidos(undefined)).toEqual(["pt"]);
    expect(idiomasValidos(["es", "pt"])).toEqual(["pt", "es"]);
  });
});
