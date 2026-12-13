import { describe, expect, it } from "vitest";
import { idsNovos, ordenarPedidos, paraImprimir, tempoDecorrido, urgencia } from "./painel";

const agora = new Date("2026-12-06T20:00:00Z");
const ha = (min: number) => new Date(agora.getTime() - min * 60_000).toISOString();

describe("tempoDecorrido", () => {
  it("menos de 1 minuto é 'agora'", () => expect(tempoDecorrido(ha(0.5), agora)).toBe("agora"));
  it("em minutos", () => expect(tempoDecorrido(ha(12), agora)).toBe("12 min"));
  it("em horas e minutos", () => expect(tempoDecorrido(ha(65), agora)).toBe("1 h 05"));
});

describe("urgencia", () => {
  it("até 14 min é normal", () => expect(urgencia(ha(14), agora)).toBe("normal"));
  it("de 15 a 24 min pede atenção", () => expect(urgencia(ha(15), agora)).toBe("atencao"));
  it("25 min ou mais está atrasado", () => expect(urgencia(ha(25), agora)).toBe("atrasado"));
});

describe("ordenarPedidos", () => {
  it("aguardando confirmação primeiro, depois do mais antigo para o mais novo", () => {
    const pedidos = [
      { id: "novo", status: "realizado" as const, criadoEm: ha(1) },
      { id: "antigo", status: "realizado" as const, criadoEm: ha(20) },
      { id: "confirmar", status: "aguardando_confirmacao" as const, criadoEm: ha(2) },
    ];
    expect(ordenarPedidos(pedidos).map((p) => p.id)).toEqual(["confirmar", "antigo", "novo"]);
  });
});

describe("idsNovos", () => {
  it("encontra o que chegou desde a última vez", () => {
    expect(idsNovos(["a", "b"], [{ id: "a" }, { id: "b" }, { id: "c" }])).toEqual(["c"]);
  });
  it("nada novo", () => expect(idsNovos(["a"], [{ id: "a" }])).toEqual([]));
});

describe("pendentesPorMesa", () => {
  it("agrupa os pedidos aguardando confirmação por mesa", async () => {
    const { pendentesPorMesa } = await import("./painel");
    const pedido = (id: string, tabId: string, mesa: number, cliente: string, status: "realizado" | "aguardando_confirmacao", qtd: number) =>
      ({ id, tabId, mesa, cliente, status, criadoEm: ha(1), itens: [{ nome: "X", qtd, adicionais: [] }] });
    expect(pendentesPorMesa([
      pedido("1", "t1", 4, "Ana", "aguardando_confirmacao", 2),
      pedido("2", "t1", 4, "Bruno", "aguardando_confirmacao", 1),
      pedido("3", "t2", 9, "Caio", "realizado", 1),
      pedido("4", "t1", 4, "Ana", "aguardando_confirmacao", 1),
    ])).toEqual([{ tabId: "t1", mesa: 4, clientes: ["Ana", "Bruno"], itens: 4 }]);
  });
});

describe("paraImprimir", () => {
  it("só pedidos confirmados que ainda não foram impressos, do mais antigo ao mais novo", () => {
    const p = (id: string, status: "realizado" | "aguardando_confirmacao", min: number) => ({ id, status, criadoEm: ha(min) });
    const lista = [p("1", "realizado", 1), p("2", "aguardando_confirmacao", 5), p("3", "realizado", 9), p("4", "realizado", 3)];
    expect(paraImprimir(new Set(["4"]), lista).map((x) => x.id)).toEqual(["3", "1"]);
  });
});

describe("avisosDoGarcom", () => {
  it("junta chamados, prontos e mesas para confirmar, cada um com id único", async () => {
    const { avisosDoGarcom } = await import("./painel");
    const ids = avisosDoGarcom({
      alertas: [{ id: "a1" }], prontos: [{ id: "p1" }],
      pedidos: [{ tabId: "t1", status: "aguardando_confirmacao" }, { tabId: "t2", status: "realizado" }],
    });
    expect(ids).toEqual([{ id: "alerta:a1" }, { id: "pronto:p1" }, { id: "mesa:t1" }]);
  });
});
