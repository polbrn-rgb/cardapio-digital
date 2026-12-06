import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { CaixaMesa } from "@/lib/repositorio/tipos";
import { ContaCaixa } from "./conta-caixa";

const item = (guestId: string, nomeCliente: string, nome: string, precoCentavos: number) =>
  ({ guestId, nomeCliente, produtoId: nome, nome, precoCentavos, qtd: 1, adicionais: [], status: "realizado" as const });
const caixa = (pagamentos: CaixaMesa["pagamentos"]): CaixaMesa => ({
  conta: { confirmada: true, meuGuestId: "", taxaServico: 10, itens: [item("a", "Ana", "Suco", 1190), item("b", "Bruno", "Limonada", 1290)] },
  pagamentos,
});
const props = { onPagar: vi.fn(), onImprimir: vi.fn(), onFechar: vi.fn() };

it("mostra total por pessoa, serviço e pede o pagamento", () => {
  render(<ContaCaixa caixa={caixa([])} {...props} />);
  expect(screen.getByText("Ana", { selector: "summary span" }).parentElement).toHaveTextContent("13,09");
  expect(screen.getByRole("region", { name: "Resumo" })).toHaveTextContent("Serviço (10%)");
  expect(screen.getByRole("form", { name: "Receber pagamento" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Fechar mesa" })).toBeNull();
});

it("com parte paga mostra quanto falta", () => {
  render(<ContaCaixa caixa={caixa([{ id: "p", forma: "dinheiro", valor: 1309, troco: 3691, criadoEm: "" }])} {...props} />);
  expect(screen.getByTestId("falta")).toHaveTextContent("14,19");
  expect(screen.getByText(/troco R\$\s36,91/)).toBeVisible();
});

it("tudo pago: some o formulário e aparece Fechar mesa", () => {
  render(<ContaCaixa caixa={caixa([{ id: "p", forma: "pix", valor: 2728, troco: 0, criadoEm: "" }])} {...props} />);
  expect(screen.queryByRole("form")).toBeNull();
  expect(screen.getByRole("button", { name: "Fechar mesa" })).toBeVisible();
});
