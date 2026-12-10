import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChipsCategorias } from "./chips-categorias";

const categorias = [{ id: "lanches", nome: "Lanches" }, { id: "bebidas", nome: "Bebidas" }];

describe("ChipsCategorias", () => {
  it("marca a categoria ativa", () => {
    render(<ChipsCategorias categorias={categorias} ativa="bebidas" onSelecionar={() => {}} />);
    expect(screen.getByRole("button", { name: "Bebidas" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Lanches" })).toHaveAttribute("aria-pressed", "false");
  });

  it("avisa qual categoria foi escolhida", async () => {
    const onSelecionar = vi.fn();
    render(<ChipsCategorias categorias={categorias} ativa="lanches" onSelecionar={onSelecionar} />);
    await userEvent.click(screen.getByRole("button", { name: "Bebidas" }));
    expect(onSelecionar).toHaveBeenCalledWith("bebidas");
  });

  it("rola as abas de lado para manter a categoria ativa à vista", () => {
    const rolar = vi.fn();
    HTMLElement.prototype.scrollTo = rolar as unknown as typeof HTMLElement.prototype.scrollTo;
    const { rerender } = render(<ChipsCategorias categorias={categorias} ativa="lanches" onSelecionar={() => {}} />);
    rolar.mockClear();
    rerender(<ChipsCategorias categorias={categorias} ativa="bebidas" onSelecionar={() => {}} />);
    expect(rolar).toHaveBeenCalledWith(expect.objectContaining({ left: expect.any(Number) }));
  });

  it("sem faixa de cor: só as abas na cor da marca (ativa cheia, as outras em tom suave)", () => {
    render(<ChipsCategorias categorias={categorias} ativa="lanches" onSelecionar={() => {}} />);
    expect(screen.getByRole("navigation").className).toContain("bg-fundo");
    expect(screen.getByRole("navigation").className).not.toContain("bg-destaque");
    expect(screen.getByRole("button", { name: "Lanches" }).className).toContain("bg-destaque");
    expect(screen.getByRole("button", { name: "Bebidas" }).className).toContain("bg-marca-suave");
  });
});
