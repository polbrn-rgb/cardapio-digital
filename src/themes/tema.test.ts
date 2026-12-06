import { describe, expect, it } from "vitest";
import { comDestaque, temaParaCssVars, varsDaMarca } from "./tema";
import { fresco } from "./fresco";

describe("temaParaCssVars", () => {
  it("transforma as cores e raios do tema em variáveis CSS", () => {
    const vars = temaParaCssVars(fresco);
    expect(vars["--cor-destaque"]).toBe(fresco.cores.destaque);
    expect(vars["--cor-fundo"]).toBe(fresco.cores.fundo);
    expect(vars["--raio-card"]).toBe(fresco.raio.card);
  });

  it("cria uma variável para cada cor do tema", () => {
    const vars = temaParaCssVars(fresco);
    const cores = Object.keys(vars).filter((k) => k.startsWith("--cor-"));
    expect(cores).toHaveLength(Object.keys(fresco.cores).length);
  });
});

describe("comDestaque", () => {
  it("troca a cor de destaque pela cor do restaurante", () => {
    expect(comDestaque(fresco, "#1F6F5C").cores.destaque).toBe("#1F6F5C");
  });

  it("não altera o tema original", () => {
    comDestaque(fresco, "#1F6F5C");
    expect(fresco.cores.destaque).toBe("#C2410C");
  });

  it("rejeita cor inválida", () => {
    expect(() => comDestaque(fresco, "vermelho")).toThrow("cor");
  });
});

describe("comDestaque: texto sobre a cor", () => {
  it("usa texto claro em cor escura e escuro em cor clara", () => {
    expect(comDestaque(fresco, "#1F6F5C").cores.sobreDestaque).toBe("#FFFFFF");
    expect(comDestaque(fresco, "#FACC15").cores.sobreDestaque).toBe("#141414");
  });
});

describe("varsDaMarca", () => {
  it("aplica a cor do restaurante, ou o tema puro se não houver cor válida", () => {
    expect(varsDaMarca(fresco, "#1F6F5C")["--cor-destaque"]).toBe("#1F6F5C");
    expect(varsDaMarca(fresco, undefined)["--cor-destaque"]).toBe(fresco.cores.destaque);
    expect(varsDaMarca(fresco, "xyz")["--cor-destaque"]).toBe(fresco.cores.destaque);
  });
});
