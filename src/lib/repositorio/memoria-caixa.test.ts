import { beforeEach, describe, expect, it } from "vitest";
import { hojeNoBrasil } from "@/domain/assinatura";
import { criarMemoria } from "./memoria";
import type { RepositorioEquipe } from "./tipos";

let equipe: RepositorioEquipe;
let tabId: string;

beforeEach(async () => {
  const m = criarMemoria();
  equipe = m.equipe;
  const ana = { slug: "demo", mesa: 7, dispositivo: "cel-ana-0001" };
  await m.cliente.abrirMesa(ana, "Ana");
  await m.cliente.fazerPedido(ana, [{ produtoId: "7", qtd: 1, adicionais: [] }]);
  tabId = (await equipe.mesasAbertas("demo"))[0].tabId;
});

describe("caixa em memória (mesmas regras do banco)", () => {
  it("a conta da mesa vem com os pagamentos registrados", async () => {
    await equipe.registrarPagamento(tabId, { forma: "pix", valor: 100, troco: 0 });
    const { conta, pagamentos } = await equipe.caixaDaMesa(tabId);
    expect(conta.itens).toHaveLength(1);
    expect(pagamentos).toMatchObject([{ forma: "pix", valor: 100, troco: 0 }]);
  });

  it("não aceita pagar mais do que falta nem troco fora do dinheiro", async () => {
    await expect(equipe.registrarPagamento(tabId, { forma: "pix", valor: 999_999, troco: 0 })).rejects.toThrow("passa do que falta");
    await expect(equipe.registrarPagamento(tabId, { forma: "pix", valor: 100, troco: 50 })).rejects.toThrow("troco");
  });

  it("os pagamentos do dia continuam no fechamento depois que a mesa fecha", async () => {
    await equipe.registrarPagamento(tabId, { forma: "dinheiro", valor: 100, troco: 900 });
    await equipe.fecharMesa(tabId);
    expect(await equipe.pagamentosDoDia("demo", hojeNoBrasil())).toEqual([{ tabId, forma: "dinheiro", valor: 100 }]);
    expect(await equipe.pagamentosDoDia("demo", "2000-01-01")).toEqual([]);
  });
});
