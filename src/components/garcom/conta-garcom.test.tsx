import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaMesa } from "@/lib/repositorio/tipos";
import { ContaGarcom } from "./conta-garcom";

const item = (guestId: string, nomeCliente: string, nome: string, precoCentavos: number) => ({
  guestId, nomeCliente, produtoId: nome, nome, precoCentavos, qtd: 1, adicionais: [], status: "realizado" as const,
});
const conta: ContaMesa = { confirmada: true, meuGuestId: "", taxaServico: 10, itens: [item("g1", "Ana", "Burger", 3000), item("g2", "Bruno", "Suco", 1000)] };

describe("ContaGarcom", () => {
  it("separa a conta por pessoa, com serviço, e mostra o total da mesa", () => {
    render(<ContaGarcom conta={conta} onFechar={vi.fn()} />);
    expect(screen.getByRole("region", { name: "Ana" })).toHaveTextContent(/33,00.*Burger/);
    expect(screen.getByRole("region", { name: "Bruno" })).toHaveTextContent(/11,00.*Suco/);
    expect(screen.getByTestId("total-mesa")).toHaveTextContent("44,00");
  });

  it("fechar a mesa pede um segundo toque para confirmar", async () => {
    const onFechar = vi.fn();
    render(<ContaGarcom conta={conta} onFechar={onFechar} />);
    await userEvent.click(screen.getByRole("button", { name: "Fechar mesa" }));
    expect(onFechar).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Toque de novo para fechar" }));
    expect(onFechar).toHaveBeenCalledOnce();
  });
});
