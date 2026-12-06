import { describe, expect, it } from "vitest";
import { cobrarSabores, faltaSabor, saboresDe } from "./sabores";
import type { Adicional } from "./tipos";

const laranja: Adicional = { id: "l", nome: "Laranja", precoCentavos: 0, sabor: true };
const morango: Adicional = { id: "m", nome: "Morango", precoCentavos: 200, sabor: true };
const uva: Adicional = { id: "u", nome: "Uva", precoCentavos: 0, sabor: true, esgotado: true };
const gelo: Adicional = { id: "g", nome: "Gelo extra", precoCentavos: 100 };
const todos = [laranja, gelo, morango, uva];

describe("sabores", () => {
  it("separa os sabores dos adicionais", () => {
    expect(saboresDe(todos).map((s) => s.id)).toEqual(["l", "m", "u"]);
    expect(saboresDe([gelo])).toEqual([]);
  });

  it("exige pelo menos 1 sabor, até o máximo do produto, e nenhum esgotado", () => {
    expect(faltaSabor({ adicionais: todos }, [])).toBe(true);
    expect(faltaSabor({ adicionais: todos }, ["l"])).toBe(false);
    expect(faltaSabor({ adicionais: todos }, ["l", "m"])).toBe(true); // padrão: 1 sabor
    expect(faltaSabor({ adicionais: todos, maxSabores: 2 }, ["l", "m"])).toBe(false);
    expect(faltaSabor({ adicionais: todos, maxSabores: 3 }, ["u"])).toBe(true);
    expect(faltaSabor({ adicionais: [gelo] }, [])).toBe(false); // produto sem sabores
  });

  it("com vários sabores, cobra só o mais caro", () => {
    const cobrados = cobrarSabores([laranja, morango, { ...laranja, id: "x", precoCentavos: 150 }, gelo]);
    expect(cobrados.map((a) => [a.id, a.precoCentavos])).toEqual([["l", 0], ["m", 200], ["x", 0], ["g", 100]]);
  });
});
