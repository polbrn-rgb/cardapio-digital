import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PedidoPainel } from "@/lib/repositorio/tipos";
import { CartaoPedido } from "./cartao-pedido";

const agora = new Date("2026-12-06T20:00:00Z");
const pedido: PedidoPainel = {
  id: "o1", tabId: "t1", mesa: 3, cliente: "Ana", status: "realizado", criadoEm: "2026-12-06T19:48:00Z",
  itens: [{ nome: "Smash", qtd: 2, adicionais: [{ id: "a", nome: "Bacon", precoCentavos: 500 }], obs: "sem cebola" }],
};

describe("CartaoPedido", () => {
  it("mostra mesa, cliente, tempo de espera, itens, adicionais e observação", () => {
    render(<CartaoPedido pedido={pedido} agora={agora} onConfirmar={vi.fn()} onConcluir={vi.fn()} />);
    const cartao = screen.getByRole("article", { name: "Pedido da mesa 3" });
    expect(cartao).toHaveTextContent("Mesa 3");
    expect(cartao).toHaveTextContent("Ana");
    expect(cartao).toHaveTextContent("12 min");
    expect(cartao).toHaveTextContent("2× Smash");
    expect(cartao).toHaveTextContent("+ Bacon");
    expect(cartao).toHaveTextContent("sem cebola");
  });

  it("pedido realizado: botão Pronto", async () => {
    const onConcluir = vi.fn();
    render(<CartaoPedido pedido={pedido} agora={agora} onConfirmar={vi.fn()} onConcluir={onConcluir} />);
    await userEvent.click(screen.getByRole("button", { name: "Pronto" }));
    expect(onConcluir).toHaveBeenCalledOnce();
  });

  it("1º pedido da mesa: pede confirmação", async () => {
    const onConfirmar = vi.fn();
    render(<CartaoPedido pedido={{ ...pedido, status: "aguardando_confirmacao" }} agora={agora} onConfirmar={onConfirmar} onConcluir={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Pronto" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirmar mesa" }));
    expect(onConfirmar).toHaveBeenCalledOnce();
  });

  it("imprime a comanda do pedido", async () => {
    const onImprimir = vi.fn();
    render(<CartaoPedido pedido={pedido} agora={agora} onConfirmar={vi.fn()} onConcluir={vi.fn()} onImprimir={onImprimir} />);
    await userEvent.click(screen.getByRole("button", { name: "Imprimir pedido da mesa 3" }));
    expect(onImprimir).toHaveBeenCalledOnce();
  });
});
