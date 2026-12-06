import { beforeEach, describe, expect, it } from "vitest";
import { criarRepositorioMemoria } from "./memoria";
import type { Repositorio } from "./tipos";

let repo: Repositorio;
const ana = { slug: "demo", mesa: 12, dispositivo: "cel-ana-0001" };
const bruno = { ...ana, dispositivo: "cel-bruno-001" };
const intruso = { ...ana, dispositivo: "cel-intruso-1" };

beforeEach(() => {
  repo = criarRepositorioMemoria();
});

describe("repositório em memória (mesmas regras do banco)", () => {
  it("carrega o cardápio só de mesa existente", async () => {
    expect((await repo.carregarCardapio("demo", 12))?.produtos.length).toBeGreaterThan(0);
    expect(await repo.carregarCardapio("demo", 999)).toBeNull();
    expect(await repo.carregarCardapio("nao-existe", 1)).toBeNull();
  });

  it("1º pedido aguarda confirmação e o preço vem do cardápio", async () => {
    await repo.abrirMesa(ana, "Ana");
    expect(await repo.fazerPedido(ana, [{ produtoId: "1", qtd: 2, adicionais: ["1-bacon"] }])).toBe("aguardando_confirmacao");
    const conta = await repo.verConta(ana);
    expect(conta.itens[0]).toMatchObject({ nomeCliente: "Ana", precoCentavos: 3490, qtd: 2 });
    expect(conta.itens[0].adicionais[0].nome).toBe("Bacon");
  });

  it("celulares diferentes na mesma conta", async () => {
    await repo.abrirMesa(ana, "Ana");
    await repo.abrirMesa(bruno, "Bruno");
    await repo.fazerPedido(ana, [{ produtoId: "1", qtd: 1, adicionais: [] }]);
    await repo.fazerPedido(bruno, [{ produtoId: "7", qtd: 1, adicionais: [] }]);
    const conta = await repo.verConta(bruno);
    expect(conta.itens.map((i) => i.nomeCliente)).toEqual(["Ana", "Bruno"]);
    expect(conta.taxaServico).toBe(10);
  });

  it("recusa intruso, produto inexistente, adicional inválido e pedido vazio", async () => {
    await repo.abrirMesa(ana, "Ana");
    await expect(repo.verConta(intruso)).rejects.toThrow();
    await expect(repo.fazerPedido(ana, [{ produtoId: "x", qtd: 1, adicionais: [] }])).rejects.toThrow();
    await expect(repo.fazerPedido(ana, [{ produtoId: "7", qtd: 1, adicionais: ["1-bacon"] }])).rejects.toThrow();
    await expect(repo.fazerPedido(ana, [])).rejects.toThrow();
  });

  it("recusa nome inválido", async () => {
    await expect(repo.abrirMesa(ana, "A")).rejects.toThrow();
  });

  it("combo: recusa pedido sem uma escolha por grupo (mesma regra do banco)", async () => {
    const bia = { slug: "demo", mesa: 9, dispositivo: "cel-bia-00001" };
    await repo.abrirMesa(bia, "Bia");
    await expect(repo.fazerPedido(bia, [{ produtoId: "11", qtd: 1, adicionais: ["11-batata"] }])).rejects.toThrow("Escolha uma opção em cada grupo");
    await expect(repo.fazerPedido(bia, [{ produtoId: "11", qtd: 1, adicionais: ["11-batata", "11-suco", "11-limonada"] }])).rejects.toThrow("Escolha uma opção");
    await repo.fazerPedido(bia, [{ produtoId: "11", qtd: 1, adicionais: ["11-onion", "11-limonada"] }]);
    expect((await repo.verConta(bia)).itens[0].adicionais.map((a) => a.grupo)).toEqual(["Acompanhamento", "Bebida"]);
  });

  it("sabores: exige escolher, recusa esgotado e, com vários, cobra só o mais caro", async () => {
    const leo = { slug: "demo", mesa: 8, dispositivo: "cel-leo-00001" };
    await repo.abrirMesa(leo, "Leo");
    await expect(repo.fazerPedido(leo, [{ produtoId: "12", qtd: 1, adicionais: [] }])).rejects.toThrow("Escolha o sabor.");
    await expect(repo.fazerPedido(leo, [{ produtoId: "12", qtd: 1, adicionais: ["12-maracuja"] }])).rejects.toThrow("Escolha o sabor.");
    await expect(repo.fazerPedido(leo, [{ produtoId: "12", qtd: 1, adicionais: ["12-laranja", "12-morango", "12-abacaxi"] }])).rejects.toThrow("Escolha o sabor.");
    await repo.fazerPedido(leo, [{ produtoId: "12", qtd: 1, adicionais: ["12-laranja", "12-morango"] }]);
    const [item] = (await repo.verConta(leo)).itens;
    expect(item.adicionais.map((a) => [a.nome, a.precoCentavos, a.sabor])).toEqual([["Laranja", 0, true], ["Morango", 200, true]]);
  });

  it("combo: a opção que cita um produto com sabores exige o sabor dele", async () => {
    const zoe = { slug: "demo", mesa: 9, dispositivo: "cel-zoe-00001" };
    await repo.abrirMesa(zoe, "Zoe");
    const combo = (adicionais: string[]) => repo.fazerPedido(zoe, [{ produtoId: "11", qtd: 1, adicionais }]);
    await expect(combo(["11-onion", "11-natural"])).rejects.toThrow("Escolha o sabor.");
    await expect(combo(["11-onion", "11-natural", "12-maracuja"])).rejects.toThrow("Escolha o sabor.");
    await expect(combo(["11-onion", "11-limonada", "12-morango"])).rejects.toThrow("Adicional inválido.");
    await combo(["11-onion", "11-natural", "12-morango"]);
    const [item] = (await repo.verConta(zoe)).itens;
    expect(item.adicionais.map((a) => [a.nome, a.precoCentavos])).toEqual([["Onion rings", 0], ["Suco natural", 0], ["Morango", 200]]);
  });
});
