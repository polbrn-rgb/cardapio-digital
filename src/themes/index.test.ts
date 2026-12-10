import { describe, expect, it } from "vitest";
import { LISTA_TEMAS, temaPorId } from "./index";
import { marcaZeroEspera } from "./marca";
import { temaParaCssVars } from "./tema";

describe("temas", () => {
  it("acha o tema pelo id e cai no Fresco se não conhecer", () => {
    expect(temaPorId("noite").nome).toBe("Noite");
    expect(temaPorId("neon").id).toBe("fresco");
    expect(temaPorId(undefined).id).toBe("fresco");
  });

  it("todos os temas definem as mesmas variáveis", () => {
    const chaves = [...LISTA_TEMAS, marcaZeroEspera].map((t) => Object.keys(temaParaCssVars(t)).sort().join());
    expect(new Set(chaves).size).toBe(1);
  });

  it("texto tem contraste AA (4,5:1) sobre o fundo em todos os temas", () => {
    const lum = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contraste = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    for (const t of [...LISTA_TEMAS, { ...marcaZeroEspera, nome: "Zero Espera" }]) {
      expect(contraste(t.cores.texto, t.cores.fundo), t.nome).toBeGreaterThanOrEqual(4.5);
      expect(contraste(t.cores.textoSuave, t.cores.fundo), t.nome).toBeGreaterThanOrEqual(4.5);
      expect(contraste(t.cores.sobreDestaque, t.cores.destaque), t.nome).toBeGreaterThanOrEqual(4.5);
    }
    // Na marca, o destaque também é cor de texto (erros, links) e o texto suave aparece sobre a superfície.
    const m = marcaZeroEspera.cores;
    expect(contraste(m.destaque, m.fundo)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(m.destaque, m.superficie)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(m.textoSuave, m.superficie)).toBeGreaterThanOrEqual(4.5);
  });

  it("o fundo é branco em todos os layouts claros", () => {
    for (const t of LISTA_TEMAS.filter((t) => t.id !== "noite")) expect(t.cores.fundo, t.nome).toBe("#FFFFFF");
  });

  it("app da equipe: fundo branco e marrom da marca nas partes fixas", () => {
    expect(marcaZeroEspera.cores.fundo).toBe("#FFFFFF");
    expect(marcaZeroEspera.cores.superficie).toBe("#EAE2D6");
  });
});
