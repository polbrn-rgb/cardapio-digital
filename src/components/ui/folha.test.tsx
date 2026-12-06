import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Folha } from "./folha";

describe("Folha (gaveta que sobe de baixo)", () => {
  it("fechada não aparece", () => {
    render(<Folha aberta={false} titulo="Seu pedido" onFechar={() => {}}>conteúdo</Folha>);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("aberta mostra o conteúdo e fecha pelo botão ou Esc", async () => {
    const onFechar = vi.fn();
    render(<Folha aberta titulo="Seu pedido" onFechar={onFechar}>conteúdo</Folha>);
    expect(screen.getByRole("dialog", { name: "Seu pedido" })).toHaveTextContent("conteúdo");
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await userEvent.keyboard("{Escape}");
    expect(onFechar).toHaveBeenCalledTimes(2);
  });
});
