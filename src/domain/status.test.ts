import { describe, expect, it } from "vitest";
import { LEGENDA_MAX, STATUS_MAX, expiraEm, podePostar, statusAtivos, temNovidade, validarLegenda } from "./status";

const agora = new Date("2026-12-12T20:00:00Z");
const foto = (id: string, criadoEm: string) => ({ id, fotoUrl: `https://x/${id}.webp`, criadoEm });

describe("statusAtivos", () => {
  it("guarda só as fotos das últimas 24 h, da mais antiga para a mais nova", () => {
    const lista = [foto("b", "2026-12-12T19:00:00Z"), foto("velha", "2026-12-11T19:59:00Z"), foto("a", "2026-12-11T20:01:00Z")];
    expect(statusAtivos(lista, agora).map((s) => s.id)).toEqual(["a", "b"]);
  });
});

describe("podePostar", () => {
  it(`aceita até ${STATUS_MAX} fotos no ar`, () => {
    const cheias = Array.from({ length: STATUS_MAX }, (_, i) => foto(String(i), "2026-12-12T19:00:00Z"));
    expect(podePostar(cheias.slice(1))).toBe(true);
    expect(podePostar(cheias)).toBe(false);
  });
});

describe("validarLegenda", () => {
  it("tira espaços e aceita vazia (sem legenda)", () => {
    expect(validarLegenda("  Chope em dobro  ")).toEqual({ ok: true, legenda: "Chope em dobro" });
    expect(validarLegenda("   ")).toEqual({ ok: true, legenda: undefined });
  });

  it(`recusa mais de ${LEGENDA_MAX} caracteres`, () => {
    expect(validarLegenda("a".repeat(LEGENDA_MAX)).ok).toBe(true);
    expect(validarLegenda("a".repeat(LEGENDA_MAX + 1))).toEqual({ ok: false, erro: `A legenda pode ter até ${LEGENDA_MAX} caracteres.` });
  });
});

describe("temNovidade", () => {
  const lista = [foto("a", "2026-12-12T18:00:00Z"), foto("b", "2026-12-12T19:00:00Z")];

  it("quem nunca viu tem novidade; sem fotos, não", () => {
    expect(temNovidade(lista, null)).toBe(true);
    expect(temNovidade([], null)).toBe(false);
  });

  it("depois de ver até a última, só foto mais nova é novidade", () => {
    expect(temNovidade(lista, "2026-12-12T19:00:00Z")).toBe(false);
    expect(temNovidade(lista, "2026-12-12T18:00:00Z")).toBe(true);
  });
});

describe("expiraEm", () => {
  it("diz quanto falta para a foto sair do ar", () => {
    expect(expiraEm("2026-12-12T19:00:00Z", agora)).toBe("sai em 23 h");
    expect(expiraEm("2026-12-11T20:30:00Z", agora)).toBe("sai em 30 min");
    expect(expiraEm("2026-12-11T20:00:30Z", agora)).toBe("sai em 1 min");
  });
});
