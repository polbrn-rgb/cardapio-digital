import { afterEach, describe, expect, it, vi } from "vitest";
import { alertar } from "./som";

afterEach(() => vi.unstubAllGlobals());

describe("alertar", () => {
  it("vibra o celular com um padrão longo, fácil de notar", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    alertar();
    expect(vibrate).toHaveBeenCalledWith([400, 150, 400, 150, 400]);
  });
  it("não quebra em aparelho sem vibração (iPhone)", () => {
    vi.stubGlobal("navigator", {});
    expect(() => alertar()).not.toThrow();
  });
});
