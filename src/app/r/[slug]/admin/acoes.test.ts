import { beforeEach, describe, expect, it, vi } from "vitest";

const repo = { salvarProduto: vi.fn(), dadosAdmin: vi.fn() };
vi.mock("@/lib/auth/sessao", () => ({ repositorioAdmin: async () => repo }));
vi.mock("@/lib/auth/usuarios", () => ({}));

const { salvarProduto } = await import("./acoes");

const suco = {
  categoriaId: "c1", nome: "Suco Natural", precoCentavos: 990, ativo: true, maxSabores: 2,
  adicionais: [
    { nome: "Gelo", precoCentavos: 0 },
    { nome: "Batata", precoCentavos: 0, grupo: "Acompanhamento" },
    { nome: "Laranja", precoCentavos: 0, sabor: true },
    { nome: "Uva", precoCentavos: 200, sabor: true, esgotado: true },
  ],
};

describe("salvarProduto", () => {
  beforeEach(() => repo.salvarProduto.mockReset());

  it("mantém sabores, esgotados, grupos e o máximo de sabores ao salvar", async () => {
    const r = await salvarProduto("demo", suco);
    expect(r.ok).toBe(true);
    expect(repo.salvarProduto).toHaveBeenCalledWith("demo", suco);
  });

  it("aceita até 20 adicionais e mais 20 sabores", async () => {
    const vinte = (sabor: boolean) => Array.from({ length: 20 }, (_, i) => ({ nome: `${sabor ? "S" : "A"}${i}`, precoCentavos: 0, ...(sabor && { sabor }) }));
    const r = await salvarProduto("demo", { ...suco, adicionais: [...vinte(false), ...vinte(true)] });
    expect(r.ok).toBe(true);
  });
});
