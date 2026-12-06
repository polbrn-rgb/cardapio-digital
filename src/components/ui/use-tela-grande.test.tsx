import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useTelaGrande } from "./use-tela-grande";

afterEach(() => vi.unstubAllGlobals());

function telaFalsa(inicial: boolean) {
  let ouvinte: () => void = () => {};
  const m = { matches: inicial, addEventListener: (_: string, f: () => void) => (ouvinte = f), removeEventListener: () => {} };
  vi.stubGlobal("matchMedia", () => m);
  return (matches: boolean) => { m.matches = matches; ouvinte(); };
}

it("acompanha a largura da tela", () => {
  const mudar = telaFalsa(false);
  const { result } = renderHook(() => useTelaGrande());
  expect(result.current).toBe(false);
  act(() => mudar(true));
  expect(result.current).toBe(true);
});

it("sem matchMedia (testes, navegadores antigos) usa o layout do celular", () => {
  vi.stubGlobal("matchMedia", undefined);
  expect(renderHook(() => useTelaGrande()).result.current).toBe(false);
});
