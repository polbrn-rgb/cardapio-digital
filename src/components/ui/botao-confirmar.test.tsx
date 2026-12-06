import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BotaoConfirmar } from "./botao-confirmar";

describe("BotaoConfirmar", () => {
  it("só executa no segundo toque", async () => {
    const acao = vi.fn();
    render(<BotaoConfirmar rotulo="Excluir" confirmar="Toque de novo para excluir" onConfirmar={acao} />);
    await userEvent.click(screen.getByRole("button", { name: "Excluir" }));
    expect(acao).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Toque de novo para excluir" }));
    expect(acao).toHaveBeenCalledOnce();
  });

  it("depois de executar volta ao rótulo normal (o botão pode continuar na tela)", async () => {
    render(<BotaoConfirmar rotulo="Bloquear" confirmar="Confirmar" onConfirmar={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Bloquear" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(screen.getByRole("button", { name: "Bloquear" })).toBeInTheDocument();
  });
});
