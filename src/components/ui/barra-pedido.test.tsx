import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BarraPedido } from "./barra-pedido";

describe("BarraPedido", () => {
  it("mostra a quantidade e o total", () => {
    render(<BarraPedido quantidade={3} totalCentavos={8770} onVerPedido={() => {}} onVerConta={() => {}} onChamarGarcom={() => {}} />);
    const botao = screen.getByRole("button", { name: /ver pedido/i });
    expect(botao).toHaveTextContent("3");
    expect(botao).toHaveTextContent(/87,70/);
  });

  it("com carrinho vazio mostra só os botões do garçom e da conta", () => {
    render(<BarraPedido quantidade={0} totalCentavos={0} onVerPedido={() => {}} onVerConta={() => {}} onChamarGarcom={() => {}} />);
    expect(screen.queryByRole("button", { name: /ver pedido/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Conta" })).toBeInTheDocument();
  });

  it("chama as ações ao tocar", async () => {
    const onVerPedido = vi.fn();
    const onVerConta = vi.fn();
    const onChamarGarcom = vi.fn();
    render(<BarraPedido quantidade={1} totalCentavos={100} onVerPedido={onVerPedido} onVerConta={onVerConta} onChamarGarcom={onChamarGarcom} />);
    await userEvent.click(screen.getByRole("button", { name: /ver pedido/i }));
    await userEvent.click(screen.getByRole("button", { name: "Conta" }));
    await userEvent.click(screen.getByRole("button", { name: "Chamar garçom" }));
    expect(onChamarGarcom).toHaveBeenCalledOnce();
    expect(onVerPedido).toHaveBeenCalledOnce();
    expect(onVerConta).toHaveBeenCalledOnce();
  });

  it("a barra fixa fica na cor da marca", () => {
    const { container } = render(<BarraPedido quantidade={1} totalCentavos={100} onVerPedido={() => {}} onVerConta={() => {}} onChamarGarcom={() => {}} />);
    expect(container.firstElementChild?.className).toContain("bg-destaque");
  });
});
