import { describe, expect, it } from "vitest";
import { avisoParaAdmin, DIAS_CARENCIA, formatarData, novoVencimento, rotuloSituacao, situacaoAssinatura } from "./assinatura";

const hoje = "2026-12-10";

describe("situacaoAssinatura", () => {
  it("em dia quando falta mais de 5 dias para vencer", () => {
    expect(situacaoAssinatura({ pagoAte: "2027-01-10", bloqueado: false }, hoje)).toEqual({ situacao: "em_dia", dias: 31 });
  });

  it("vencendo nos últimos 5 dias, incluindo o próprio dia", () => {
    expect(situacaoAssinatura({ pagoAte: "2026-12-15", bloqueado: false }, hoje)).toEqual({ situacao: "vencendo", dias: 5 });
    expect(situacaoAssinatura({ pagoAte: hoje, bloqueado: false }, hoje)).toEqual({ situacao: "vencendo", dias: 0 });
  });

  it(`atrasada (mas funcionando) por até ${DIAS_CARENCIA} dias depois do vencimento`, () => {
    expect(situacaoAssinatura({ pagoAte: "2026-12-09", bloqueado: false }, hoje)).toEqual({ situacao: "atrasada", dias: 1 });
    expect(situacaoAssinatura({ pagoAte: "2026-12-05", bloqueado: false }, hoje)).toEqual({ situacao: "atrasada", dias: 5 });
  });

  it("bloqueada depois da carência ou quando o dono bloqueia", () => {
    expect(situacaoAssinatura({ pagoAte: "2026-12-04", bloqueado: false }, hoje)).toEqual({ situacao: "bloqueada", dias: 6 });
    expect(situacaoAssinatura({ pagoAte: "2027-05-01", bloqueado: true }, hoje).situacao).toBe("bloqueada");
  });

  it("sem data de vencimento é cortesia: sempre em dia", () => {
    expect(situacaoAssinatura({ pagoAte: null, bloqueado: false }, hoje)).toEqual({ situacao: "em_dia", dias: null });
  });
});

describe("novoVencimento", () => {
  it("soma meses a partir do vencimento atual quando ainda está em dia", () => {
    expect(novoVencimento("2026-12-20", hoje, 1)).toBe("2027-01-20");
    expect(novoVencimento("2026-12-20", hoje, 3)).toBe("2027-03-20");
  });

  it("soma a partir de hoje quando já venceu ou não tinha data", () => {
    expect(novoVencimento("2026-11-01", hoje, 1)).toBe("2027-01-10");
    expect(novoVencimento(null, hoje, 1)).toBe("2027-01-10");
  });

  it("não pula para o mês seguinte em dia 31", () => {
    expect(novoVencimento("2027-01-31", hoje, 1)).toBe("2027-02-28");
  });
});

describe("textos", () => {
  it("rótulo curto da situação (painel do dono)", () => {
    expect(rotuloSituacao({ situacao: "em_dia", dias: 31 })).toBe("Em dia");
    expect(rotuloSituacao({ situacao: "em_dia", dias: null })).toBe("Cortesia");
    expect(rotuloSituacao({ situacao: "vencendo", dias: 0 })).toBe("Vence hoje");
    expect(rotuloSituacao({ situacao: "vencendo", dias: 1 })).toBe("Vence amanhã");
    expect(rotuloSituacao({ situacao: "vencendo", dias: 3 })).toBe("Vence em 3 dias");
    expect(rotuloSituacao({ situacao: "atrasada", dias: 1 })).toBe("Atrasada há 1 dia");
    expect(rotuloSituacao({ situacao: "bloqueada", dias: 9 })).toBe("Bloqueada");
  });

  it("aviso para o admin só quando está vencendo ou atrasada", () => {
    expect(avisoParaAdmin({ situacao: "em_dia", dias: 20 })).toBeNull();
    expect(avisoParaAdmin({ situacao: "vencendo", dias: 2 })).toBe("Sua mensalidade vence em 2 dias.");
    expect(avisoParaAdmin({ situacao: "atrasada", dias: 2 }))
      .toBe("Sua mensalidade está atrasada há 2 dias. O sistema será suspenso em 4 dias se o pagamento não for feito.");
    expect(avisoParaAdmin({ situacao: "atrasada", dias: 5 }))
      .toBe("Sua mensalidade está atrasada há 5 dias. O sistema será suspenso amanhã se o pagamento não for feito.");
  });

  it("data no formato brasileiro", () => {
    expect(formatarData("2027-01-09")).toBe("09/01/2027");
  });
});
