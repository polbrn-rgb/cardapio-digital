import { describe, expect, it } from "vitest";
import { resumirConta } from "./conta";
import type { ItemConta } from "./tipos";

const item = (guestId: string, nomeCliente: string, precoCentavos: number, qtd = 1): ItemConta => ({
  produtoId: `p-${precoCentavos}`,
  nome: "Produto",
  precoCentavos,
  qtd,
  adicionais: [],
  guestId,
  nomeCliente,
});

const itens = [item("g1", "Ana", 3000), item("g2", "Bruno", 1995), item("g1", "Ana", 500, 2)];

describe("resumirConta", () => {
  it("separa o total por pessoa, na ordem em que pediram", () => {
    const { pessoas } = resumirConta(itens, 0);
    expect(pessoas.map((p) => [p.nome, p.subtotal])).toEqual([
      ["Ana", 4000],
      ["Bruno", 1995],
    ]);
  });

  it("lista os itens de cada pessoa", () => {
    const { pessoas } = resumirConta(itens, 0);
    expect(pessoas[0].itens).toHaveLength(2);
  });

  it("aplica a taxa de serviço por pessoa", () => {
    const bruno = resumirConta(itens, 10).pessoas[1];
    expect([bruno.taxa, bruno.total]).toEqual([200, 2195]);
  });

  it("o total da mesa é a soma das pessoas (sem diferença de centavos)", () => {
    const conta = resumirConta(itens, 10);
    const somaPessoas = conta.pessoas.reduce((s, p) => s + p.total, 0);
    expect(conta.total).toBe(somaPessoas);
    expect([conta.subtotal, conta.taxa, conta.total]).toEqual([5995, 600, 6595]);
  });

  it("conta vazia tem tudo zerado", () => {
    expect(resumirConta([], 10)).toEqual({ pessoas: [], subtotal: 0, taxa: 0, total: 0 });
  });
});
