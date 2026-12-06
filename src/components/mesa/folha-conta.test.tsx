import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaMesa } from "@/lib/repositorio/tipos";
import { FolhaConta } from "./folha-conta";

const item = (guestId: string, nomeCliente: string, nome: string, precoCentavos: number) => ({
  guestId, nomeCliente, produtoId: nome, nome, precoCentavos, qtd: 1, adicionais: [], status: "realizado" as const,
});
const conta: ContaMesa = {
  confirmada: true, meuGuestId: "g1", taxaServico: 10,
  itens: [item("g1", "Ana", "Burger", 3000), item("g2", "Bruno", "Suco", 1000)],
};

describe("FolhaConta", () => {
  it("começa mostrando só os meus itens, com taxa e total", () => {
    render(<FolhaConta conta={conta} onPedirConta={vi.fn()} />);
    expect(screen.getByText(/Burger/)).toBeInTheDocument();
    expect(screen.queryByText(/Suco/)).not.toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent(/33,00/);
  });

  it("na aba Mesa toda mostra cada pessoa e o total da mesa", async () => {
    render(<FolhaConta conta={conta} onPedirConta={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Mesa toda" }));
    expect(screen.getByText("Bruno")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent(/44,00/);
  });

  it("avisa quando o 1º pedido ainda aguarda confirmação", () => {
    render(<FolhaConta conta={{ ...conta, confirmada: false }} onPedirConta={vi.fn()} />);
    expect(screen.getByText(/aguardando confirmação/i)).toBeInTheDocument();
  });

  it("pede a conta", async () => {
    const onPedirConta = vi.fn();
    render(<FolhaConta conta={conta} onPedirConta={onPedirConta} />);
    await userEvent.click(screen.getByRole("button", { name: "Pedir a conta" }));
    expect(onPedirConta).toHaveBeenCalledOnce();
  });

  it("conta vazia", () => {
    render(<FolhaConta conta={{ ...conta, itens: [] }} onPedirConta={vi.fn()} />);
    expect(screen.getByText(/nenhum pedido ainda/i)).toBeInTheDocument();
  });
});
