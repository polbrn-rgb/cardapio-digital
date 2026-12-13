import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useTelaLigada } from "./use-tela-ligada";

afterEach(() => vi.unstubAllGlobals());

describe("useTelaLigada", () => {
  it("pede para a tela não apagar e pede de novo ao voltar para a aba", async () => {
    const release = vi.fn();
    const request = vi.fn(async () => ({ release }));
    vi.stubGlobal("navigator", { ...navigator, wakeLock: { request } });
    const { unmount } = renderHook(() => useTelaLigada());
    await act(async () => {});
    expect(request).toHaveBeenCalledWith("screen");
    await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
    expect(request).toHaveBeenCalledTimes(2);
    unmount();
    expect(release).toHaveBeenCalled();
  });
  it("não quebra em navegador sem suporte", () => {
    expect(() => renderHook(() => useTelaLigada())).not.toThrow();
  });
});
