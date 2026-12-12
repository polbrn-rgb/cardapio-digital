import { beforeEach, describe, expect, it, vi } from "vitest";
import { criarMemoria } from "./memoria";
import type { Repositorio } from "./tipos";
import type { ProdutoEditado, RepositorioAdmin } from "./tipos-admin";

let cliente: Repositorio;
let admin: RepositorioAdmin;
const ana = { slug: "demo", mesa: 4, dispositivo: "cel-ana-0001" };
const novo = (extra: Partial<ProdutoEditado> = {}): ProdutoEditado => ({
  categoriaId: "lanches", nome: "X-Teste", precoCentavos: 2000, ativo: true,
  adicionais: [{ nome: "Bacon", precoCentavos: 500 }, { nome: "Ovo", precoCentavos: 300 }], ...extra,
});

beforeEach(() => {
  ({ cliente, admin } = criarMemoria());
});

describe("repositório do admin em memória (mesmas regras do banco)", () => {
  it("só o restaurante do admin", async () => {
    await expect(admin.dadosAdmin("outro")).rejects.toThrow("Sem permissão.");
  });

  it("cria e renomeia categoria; não exclui categoria com produtos", async () => {
    const id = await admin.salvarCategoria("demo", null, " Saladas ");
    await admin.salvarCategoria("demo", id, "Saladas verdes");
    expect((await admin.dadosAdmin("demo")).categorias.at(-1)).toEqual({ id, nome: "Saladas verdes" });
    await expect(admin.salvarCategoria("demo", null, "")).rejects.toThrow("Nome da categoria inválido.");
    await expect(admin.excluirCategoria("lanches")).rejects.toThrow("Categoria tem produtos");
    await admin.excluirCategoria(id);
    expect((await admin.dadosAdmin("demo")).categorias.some((c) => c.id === id)).toBe(false);
  });

  it("cria produto que o cliente já vê e edita adicionais mantendo os ids", async () => {
    const id = await admin.salvarProduto("demo", novo());
    const [bacon] = (await admin.dadosAdmin("demo")).produtos.find((p) => p.id === id)!.adicionais!;
    await admin.salvarProduto("demo", novo({ id, precoCentavos: 2500, adicionais: [{ ...bacon, nome: "Bacon duplo" }, { nome: "Queijo", precoCentavos: 400 }] }));
    const produto = (await cliente.carregarCardapio("demo", 4))!.produtos.find((p) => p.id === id)!;
    expect(produto.precoCentavos).toBe(2500);
    expect(produto.adicionais!.map((a) => a.nome)).toEqual(["Bacon duplo", "Queijo"]);
    expect(produto.adicionais![0].id).toBe(bacon.id);
  });

  it("salva sabores com esgotado e quantos o cliente pode escolher", async () => {
    const id = await admin.salvarProduto("demo", novo({ maxSabores: 2, adicionais: [
      { nome: "Uva", precoCentavos: 0, sabor: true, esgotado: true }, { nome: "Kiwi", precoCentavos: 200, sabor: true },
    ] }));
    const produto = (await cliente.carregarCardapio("demo", 4))!.produtos.find((p) => p.id === id)!;
    expect(produto.maxSabores).toBe(2);
    expect(produto.adicionais!.map((a) => [a.nome, a.precoCentavos, a.sabor, a.esgotado])).toEqual([["Uva", 0, true, true], ["Kiwi", 200, true, undefined]]);
    await expect(admin.salvarProduto("demo", novo({ maxSabores: 3, adicionais: [{ nome: "Uva", precoCentavos: 0, sabor: true }] })))
      .rejects.toThrow("Quantidade de sabores inválida.");
  });

  it("valida produto", async () => {
    await expect(admin.salvarProduto("demo", novo({ nome: " " }))).rejects.toThrow("Nome do produto inválido.");
    await expect(admin.salvarProduto("demo", novo({ precoCentavos: -1 }))).rejects.toThrow("Preço inválido.");
    await expect(admin.salvarProduto("demo", novo({ categoriaId: "x" }))).rejects.toThrow("Categoria inválida.");
  });

  it("produto esgotado não pode ser pedido e preço novo vale para o pedido", async () => {
    await admin.salvarProduto("demo", novo({ id: "2", categoriaId: "lanches", ativo: false, adicionais: [] }));
    await admin.salvarProduto("demo", novo({ id: "3", categoriaId: "lanches", precoCentavos: 999, adicionais: [] }));
    await cliente.abrirMesa(ana, "Ana");
    await expect(cliente.fazerPedido(ana, [{ produtoId: "2", qtd: 1, adicionais: [] }])).rejects.toThrow("Produto indisponível.");
    await cliente.fazerPedido(ana, [{ produtoId: "3", qtd: 1, adicionais: [] }]);
    expect((await cliente.verConta(ana)).itens[0].precoCentavos).toBe(999);
  });

  it("exclui produto", async () => {
    await admin.excluirProduto("5");
    expect((await admin.dadosAdmin("demo")).produtos.some((p) => p.id === "5")).toBe(false);
  });

  it("marca e taxa aparecem para o cliente; taxa acima de 30% é recusada", async () => {
    await admin.salvarMarca("demo", { nome: "Casa Nova", tema: "bistro", corDestaque: "#1F6F5C", config: { taxaServico: 12, observacoes: false, idiomas: ["en"] } });
    const cardapio = (await cliente.carregarCardapio("demo", 4))!;
    expect(cardapio.restaurante).toMatchObject({ nome: "Casa Nova", corDestaque: "#1F6F5C", observacoes: false, tema: "bistro", idiomas: ["pt", "en"] });
    await cliente.abrirMesa(ana, "Ana");
    expect((await cliente.verConta(ana)).taxaServico).toBe(12);
    await expect(admin.salvarMarca("demo", { nome: "X", tema: "fresco", config: { taxaServico: 50, observacoes: true, idiomas: [] } })).rejects.toThrow("entre 0% e 30%");
    await expect(admin.salvarMarca("demo", { nome: "X", tema: "neon" as "fresco", config: { taxaServico: 0, observacoes: true, idiomas: [] } })).rejects.toThrow("Layout inválido.");
    await expect(admin.salvarMarca("demo", { nome: "X", tema: "fresco", corDestaque: "vermelho", config: { taxaServico: 0, observacoes: true, idiomas: [] } })).rejects.toThrow("Cor inválida.");
  });

  it("define o número de mesas, sem apagar mesa com conta", async () => {
    await cliente.abrirMesa(ana, "Ana");
    await expect(admin.definirMesas("demo", 3)).rejects.toThrow("A mesa 4 já tem histórico");
    await admin.definirMesas("demo", 8);
    expect((await admin.dadosAdmin("demo")).mesas).toBe(8);
    expect(await cliente.carregarCardapio("demo", 9)).toBeNull();
    await expect(admin.definirMesas("demo", 0)).rejects.toThrow("Escolha entre 1 e 300 mesas.");
  });

  it("adiciona, muda as áreas e remove alguém da equipe, mas não a si mesmo", async () => {
    await admin.adicionarMembro("demo", { id: "u-2", email: "ze@x.com" }, ["cozinha"]);
    await admin.adicionarMembro("demo", { id: "u-2", email: "ze@x.com" }, ["garcom", "cozinha"]);
    expect((await admin.dadosAdmin("demo")).equipe).toContainEqual({ userId: "u-2", email: "ze@x.com", papel: "equipe", areas: ["cozinha", "garcom"] });
    await expect(admin.adicionarMembro("demo", { id: "u-2", email: "ze@x.com" }, [])).rejects.toThrow("Marque pelo menos uma área");
    await admin.removerMembro("demo", "u-2");
    expect((await admin.dadosAdmin("demo")).equipe).toHaveLength(1);
    const [eu] = (await admin.dadosAdmin("demo")).equipe;
    await expect(admin.removerMembro("demo", eu.userId)).rejects.toThrow("Você não pode remover a si mesmo.");
  });
});

describe("status do restaurante (memória)", () => {
  const foto = (n: number) => ({ fotoUrl: `https://x/${n}.webp` });

  it("admin posta; o cliente vê no cardápio, na ordem em que foram postadas", async () => {
    await admin.postarStatus("demo", { fotoUrl: "https://x/a.webp", legenda: "  Chope em dobro  " });
    await admin.postarStatus("demo", { fotoUrl: "https://x/b.webp", legenda: "   " });
    const { status } = (await cliente.carregarCardapio("demo", 1))!;
    expect(status.map((s) => [s.fotoUrl, s.legenda])).toEqual([["https://x/a.webp", "Chope em dobro"], ["https://x/b.webp", undefined]]);
    expect((await admin.dadosAdmin("demo")).status).toEqual(status);
  });

  it("no máximo 5 fotos; removendo uma, cabe outra", async () => {
    for (const n of [1, 2, 3, 4, 5]) await admin.postarStatus("demo", foto(n));
    await expect(admin.postarStatus("demo", foto(6))).rejects.toThrow("O status já tem 5 fotos.");
    await admin.removerStatus((await admin.dadosAdmin("demo")).status[0].id);
    await admin.postarStatus("demo", foto(6));
    expect((await admin.dadosAdmin("demo")).status.map((s) => s.fotoUrl).at(-1)).toBe("https://x/6.webp");
  });

  it("recusa legenda longa, foto inválida e outro restaurante", async () => {
    await expect(admin.postarStatus("demo", { fotoUrl: "https://x/a.webp", legenda: "a".repeat(121) })).rejects.toThrow("até 120 caracteres");
    await expect(admin.postarStatus("demo", { fotoUrl: "javascript:alert(1)" })).rejects.toThrow("Foto inválida.");
    await expect(admin.postarStatus("outro", foto(1))).rejects.toThrow("Sem permissão.");
  });

  it("foto com mais de 24 h some do cardápio e não conta no limite", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-12T10:00:00Z"), toFake: ["Date"] });
    for (const n of [1, 2, 3, 4, 5]) await admin.postarStatus("demo", foto(n));
    vi.setSystemTime(new Date("2026-12-13T10:01:00Z"));
    expect((await cliente.carregarCardapio("demo", 1))!.status).toEqual([]);
    await admin.postarStatus("demo", foto(6));
    expect((await admin.dadosAdmin("demo")).status).toHaveLength(1);
    vi.useRealTimers();
  });
});
