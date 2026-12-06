import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CartaoChamado, CartaoConfirmar, LinhaMesa } from "./cartoes";

const agora = new Date("2026-12-06T20:00:00Z");

describe("CartaoChamado", () => {
  it("mostra a mesa, o motivo, quem chamou e há quanto tempo", async () => {
    const onAtender = vi.fn();
    render(<CartaoChamado alerta={{ id: "a1", mesa: 4, cliente: "Ana", tipo: "conta", criadoEm: "2026-12-06T19:57:00Z" }} agora={agora} onAtender={onAtender} />);
    expect(screen.getByRole("article", { name: "Chamado da mesa 4" })).toHaveTextContent(/Mesa 4.*Pediu a conta.*Ana.*3 min/);
    await userEvent.click(screen.getByRole("button", { name: "Atendido" }));
    expect(onAtender).toHaveBeenCalledOnce();
  });
});

describe("CartaoConfirmar", () => {
  it("mostra quem está na mesa e confirma", async () => {
    const onConfirmar = vi.fn();
    render(<CartaoConfirmar pendente={{ tabId: "t1", mesa: 4, clientes: ["Ana", "Bruno"], itens: 3 }} onConfirmar={onConfirmar} />);
    expect(screen.getByRole("article", { name: "Confirmar mesa 4" })).toHaveTextContent(/Ana, Bruno.*3 itens/);
    await userEvent.click(screen.getByRole("button", { name: "Confirmar mesa" }));
    expect(onConfirmar).toHaveBeenCalledOnce();
  });
});

describe("LinhaMesa", () => {
  const mesa = { tabId: "t1", mesa: 4, confirmada: true, abertaEm: "", pessoas: 2, subtotalCentavos: 10000, pediuConta: false };

  it("mostra pessoas e subtotal e abre a conta", async () => {
    const onAbrir = vi.fn();
    render(<LinhaMesa mesa={mesa} onAbrir={onAbrir} />);
    const botao = screen.getByRole("button", { name: /Mesa 4/ });
    expect(botao).toHaveTextContent(/2 pessoas.*100,00/);
    await userEvent.click(botao);
    expect(onAbrir).toHaveBeenCalledOnce();
  });

  it("destaca quando pediu a conta", () => {
    render(<LinhaMesa mesa={{ ...mesa, pediuConta: true, pessoas: 1 }} onAbrir={vi.fn()} />);
    expect(screen.getByRole("button", { name: /Mesa 4/ })).toHaveTextContent(/1 pessoa\b.*Pediu a conta/);
  });
});
