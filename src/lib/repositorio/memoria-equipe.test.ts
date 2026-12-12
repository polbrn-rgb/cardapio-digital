import { beforeEach, describe, expect, it } from "vitest";
import { criarMemoria } from "./memoria";
import type { Repositorio, RepositorioEquipe } from "./tipos";

let cliente: Repositorio;
let equipe: RepositorioEquipe;
const ana = { slug: "demo", mesa: 3, dispositivo: "cel-ana-0001" };

beforeEach(async () => {
  ({ cliente, equipe } = criarMemoria());
  await cliente.abrirMesa(ana, "Ana");
  await cliente.fazerPedido(ana, [{ produtoId: "1", qtd: 2, adicionais: ["1-bacon"], obs: "bem passado" }]);
  await cliente.criarAlerta(ana, "garcom");
});

describe("repositório da equipe em memória (mesmas regras do banco)", () => {
  it("o painel mostra o pedido com mesa, cliente e itens, e o alerta", async () => {
    const { pedidos, alertas } = await equipe.painel("demo");
    expect(pedidos[0]).toMatchObject({ mesa: 3, cliente: "Ana", status: "aguardando_confirmacao" });
    expect(pedidos[0].itens[0]).toMatchObject({ nome: "Smash duplo da casa", qtd: 2, obs: "bem passado" });
    expect(alertas[0]).toMatchObject({ mesa: 3, cliente: "Ana", tipo: "garcom" });
  });

  it("confirmar a mesa libera os pedidos e os próximos entram como realizados", async () => {
    const { pedidos } = await equipe.painel("demo");
    await equipe.confirmarMesa(pedidos[0].tabId);
    expect((await equipe.painel("demo")).pedidos[0].status).toBe("realizado");
    expect(await cliente.fazerPedido(ana, [{ produtoId: "7", qtd: 1, adicionais: [] }])).toBe("realizado");
    expect((await cliente.verConta(ana)).confirmada).toBe(true);
  });

  it("atender alerta e concluir pedido tiram do painel", async () => {
    const { pedidos, alertas } = await equipe.painel("demo");
    await equipe.atenderAlerta(alertas[0].id);
    await equipe.concluirPedido(pedidos[0].id);
    expect(await equipe.painel("demo")).toMatchObject({ pedidos: [], alertas: [] });
  });

  it("depois de atendido, o cliente pode chamar de novo", async () => {
    const { alertas } = await equipe.painel("demo");
    await equipe.atenderAlerta(alertas[0].id);
    await cliente.criarAlerta(ana, "garcom");
    expect((await equipe.painel("demo")).alertas).toHaveLength(1);
  });

  it("restaurante desconhecido é recusado", async () => {
    await expect(equipe.painel("outro")).rejects.toThrow();
  });
});

describe("pedido pronto (memória)", () => {
  it("concluído na cozinha aparece como pronto para o garçom até ser entregue", async () => {
    const [pedido] = (await equipe.painel("demo")).pedidos;
    expect((await equipe.painel("demo")).prontos).toEqual([]);
    await equipe.concluirPedido(pedido.id);
    const [pronto] = (await equipe.painel("demo")).prontos;
    expect(pronto).toMatchObject({ id: pedido.id, tabId: pedido.tabId, mesa: 3, cliente: "Ana", itens: [{ nome: "Smash duplo da casa", qtd: 2 }] });
    expect(pronto.prontoEm).toEqual(expect.any(String));
    await equipe.entregarPedido(pedido.id);
    expect((await equipe.painel("demo")).prontos).toEqual([]);
  });

  it("pedido ainda na cozinha não pode ser marcado como entregue", async () => {
    const [pedido] = (await equipe.painel("demo")).pedidos;
    await equipe.entregarPedido(pedido.id);
    await equipe.concluirPedido(pedido.id);
    expect((await equipe.painel("demo")).prontos).toHaveLength(1);
  });

  it("mesa fechada não deixa pronto pendente", async () => {
    const [pedido] = (await equipe.painel("demo")).pedidos;
    await equipe.concluirPedido(pedido.id);
    await equipe.fecharMesa(pedido.tabId);
    expect((await equipe.painel("demo")).prontos).toEqual([]);
  });
});

describe("garçom (memória)", () => {
  it("lista mesas abertas com pessoas, subtotal e pedido de conta", async () => {
    await cliente.criarAlerta(ana, "conta");
    const [mesa] = await equipe.mesasAbertas("demo");
    expect(mesa).toMatchObject({ mesa: 3, pessoas: 1, subtotalCentavos: 7980, pediuConta: true, confirmada: false });
  });

  it("vê a conta da mesa e fecha", async () => {
    const [mesa] = await equipe.mesasAbertas("demo");
    const conta = await equipe.contaDaMesa(mesa.tabId);
    expect(conta.itens[0]).toMatchObject({ nomeCliente: "Ana", qtd: 2 });
    await equipe.fecharMesa(mesa.tabId);
    expect(await equipe.mesasAbertas("demo")).toEqual([]);
    expect((await equipe.painel("demo")).alertas).toEqual([]);
    await expect(cliente.verConta(ana)).rejects.toThrow();
    await cliente.abrirMesa(ana, "Ana");
    expect((await cliente.verConta(ana)).itens).toEqual([]);
  });
});
