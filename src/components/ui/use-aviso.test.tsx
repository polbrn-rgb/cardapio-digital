import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAviso } from "./use-aviso";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("useAviso", () => {
  it("some depois de 3 segundos", () => {
    const { result } = renderHook(() => useAviso());
    act(() => result.current[1]("Oi"));
    expect(result.current[0]).toBe("Oi");
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current[0]).toBeNull();
  });

  it("um aviso novo ganha os 3 segundos inteiros (o anterior não o apaga antes)", () => {
    const { result } = renderHook(() => useAviso());
    act(() => result.current[1]("Item no pedido"));
    act(() => vi.advanceTimersByTime(2000));
    act(() => result.current[1]("Pedido enviado"));
    act(() => vi.advanceTimersByTime(1500));
    expect(result.current[0]).toBe("Pedido enviado");
    act(() => vi.advanceTimersByTime(1500));
    expect(result.current[0]).toBeNull();
  });
});
