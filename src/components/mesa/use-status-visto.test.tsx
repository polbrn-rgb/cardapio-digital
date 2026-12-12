import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useStatusVisto } from "./use-status-visto";

const fotos = [{ id: "a", fotoUrl: "https://x/a.webp", criadoEm: "2026-12-12T18:00:00Z" }, { id: "b", fotoUrl: "https://x/b.webp", criadoEm: "2026-12-12T19:00:00Z" }];

beforeEach(() => localStorage.clear());

describe("useStatusVisto", () => {
  it("tem novidade até ver a última foto, e lembra disso neste celular", () => {
    const { result } = renderHook(() => useStatusVisto("casa", fotos));
    expect(result.current.novidade).toBe(true);
    act(() => result.current.marcarVisto("2026-12-12T18:00:00Z"));
    expect(result.current.novidade).toBe(true);
    act(() => result.current.marcarVisto("2026-12-12T19:00:00Z"));
    expect(result.current.novidade).toBe(false);
    expect(renderHook(() => useStatusVisto("casa", fotos)).result.current.novidade).toBe(false);
  });

  it("voltar para uma foto antiga não desmarca as mais novas", () => {
    const { result } = renderHook(() => useStatusVisto("casa", fotos));
    act(() => result.current.marcarVisto("2026-12-12T19:00:00Z"));
    act(() => result.current.marcarVisto("2026-12-12T18:00:00Z"));
    expect(result.current.novidade).toBe(false);
  });
});
