import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CarregandoLista } from "./carregando-lista";

describe("CarregandoLista", () => {
  it("avisa leitores de tela que está carregando", () => {
    render(<CarregandoLista rotulo="Carregando conta" />);
    expect(screen.getByRole("status", { name: "Carregando conta" })).toHaveAttribute("aria-busy", "true");
  });
});
