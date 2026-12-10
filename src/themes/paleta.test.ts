import { describe, expect, it } from "vitest";
import { LISTA_TEMAS } from "./index";
import { contraste, misturar, paletaDaMarca } from "./paleta";

describe("misturar", () => {
  it("mistura duas cores na proporção pedida", () => {
    expect(misturar("#000000", "#FFFFFF", 0)).toBe("#000000");
    expect(misturar("#000000", "#FFFFFF", 1)).toBe("#FFFFFF");
    expect(misturar("#000000", "#FFFFFF", 0.5)).toBe("#808080");
  });
});

describe("paletaDaMarca", () => {
  const marcas = ["#C2410C", "#1F6F5C", "#FACC15", "#0B1F4B", "#7C3AED", "#FFFFFF", "#000000"];

  it("tinge o fundo do tema com a cor da marca (aba inativa e linhas)", () => {
    const p = paletaDaMarca({ destaque: "#1F6F5C", fundo: "#FFFFFF", texto: "#141414" });
    expect(p.suave).not.toBe("#FFFFFF");
    expect(p.linha).not.toBe(p.suave);
  });

  it("o texto da marca lê bem (AA) sobre o fundo e sobre o tom suave, em qualquer tema e cor", () => {
    for (const t of LISTA_TEMAS) {
      for (const cor of marcas) {
        const p = paletaDaMarca({ destaque: cor, fundo: t.cores.fundo, texto: t.cores.texto });
        expect(contraste(p.texto, t.cores.fundo), `${t.nome} ${cor} fundo`).toBeGreaterThanOrEqual(4.5);
        expect(contraste(p.texto, p.suave), `${t.nome} ${cor} suave`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("mantém a cor exata da marca quando ela já tem contraste suficiente", () => {
    expect(paletaDaMarca({ destaque: "#9E4318", fundo: "#FFFFFF", texto: "#141414" }).texto).toBe("#9E4318");
  });
});
