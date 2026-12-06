import { describe, expect, it } from "vitest";
import { idsNovos, ordenarPedidos, tempoDecorrido, urgencia } from "./painel";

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
