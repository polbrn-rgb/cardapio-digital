import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VisorStatus } from "./visor-status";

const fotos = [
  { id: "a", fotoUrl: "https://x/a.webp", legenda: "Chope em dobro", criadoEm: "2026-12-12T18:00:00Z" },
  { id: "b", fotoUrl: "https://x/b.webp", criadoEm: "2026-12-12T19:00:00Z" },
];
const abrir = (extra = {}) => {
  const props = { fotos, restaurante: "Casa Nova", onFechar: vi.fn(), onVer: vi.fn(), ...extra };
  render(<VisorStatus {...props} />);
  return props;
};
const fotoAtual = () => screen.getByRole("dialog", { name: "Status de Casa Nova" }).querySelector("img[data-foto]")?.getAttribute("src");

afterEach(() => vi.useRealTimers());

describe("VisorStatus", () => {
  it("abre na 1ª foto com a legenda e marca como vista", () => {
    const { onVer } = abrir();
    expect(fotoAtual()).toBe("https://x/a.webp");
    expect(screen.getByText("Chope em dobro")).toBeInTheDocument();
    expect(onVer).toHaveBeenLastCalledWith("2026-12-12T18:00:00Z");
  });

  it("toque à direita passa, à esquerda volta; depois da última, fecha", async () => {
    const { onFechar, onVer } = abrir();
    await userEvent.click(screen.getByRole("button", { name: "Próxima foto" }));
    expect(fotoAtual()).toBe("https://x/b.webp");
    expect(onVer).toHaveBeenLastCalledWith("2026-12-12T19:00:00Z");
    await userEvent.click(screen.getByRole("button", { name: "Foto anterior" }));
    expect(fotoAtual()).toBe("https://x/a.webp");
    await userEvent.click(screen.getByRole("button", { name: "Próxima foto" }));
    await userEvent.click(screen.getByRole("button", { name: "Próxima foto" }));
    expect(onFechar).toHaveBeenCalledOnce();
  });

  it("passa sozinho depois de alguns segundos", () => {
    vi.useFakeTimers();
    abrir();
    act(() => vi.advanceTimersByTime(6000));
    expect(fotoAtual()).toBe("https://x/b.webp");
  });

  it("fecha no X e com Esc; setas do teclado navegam", async () => {
    const { onFechar } = abrir();
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(fotoAtual()).toBe("https://x/b.webp");
    fireEvent.keyDown(document, { key: "Escape" });
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onFechar).toHaveBeenCalledTimes(2);
  });
});
