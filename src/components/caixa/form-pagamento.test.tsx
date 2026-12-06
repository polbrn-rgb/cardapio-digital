import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { ResumoPessoa } from "@/domain/conta";
import { FormPagamento } from "./form-pagamento";

const pessoa = (guestId: string, nome: string, total: number): ResumoPessoa => ({ guestId, nome, itens: [], subtotal: total, taxa: 0, total });
const pessoas = [pessoa("a", "Ana", 1309), pessoa("b", "Bruno", 1419)];

it("já vem com o que falta e registra no Pix", async () => {
  const onRegistrar = vi.fn().mockResolvedValue(undefined);
  render(<FormPagamento falta={2728} pessoas={pessoas} onRegistrar={onRegistrar} />);
  expect(screen.getByLabelText("Valor a pagar")).toHaveValue("27,28");
  await userEvent.click(screen.getByRole("button", { name: /Receber R\$\s27,28/ }));
  expect(onRegistrar).toHaveBeenCalledWith({ forma: "pix", valor: 2728, troco: 0 });
});

it("dinheiro: paga a parte de uma pessoa com uma nota maior e calcula o troco", async () => {
  const onRegistrar = vi.fn().mockResolvedValue(undefined);
  render(<FormPagamento falta={2728} pessoas={pessoas} onRegistrar={onRegistrar} />);
  await userEvent.click(screen.getByRole("button", { name: "Dinheiro" }));
  await userEvent.click(screen.getByRole("button", { name: "Ana" }));
  await userEvent.type(screen.getByLabelText("Dinheiro recebido (para o troco)"), "50");
  expect(screen.getByTestId("troco")).toHaveTextContent("36,91");
  await userEvent.click(screen.getByRole("button", { name: /Receber R\$\s13,09/ }));
  expect(onRegistrar).toHaveBeenCalledWith({ forma: "dinheiro", valor: 1309, troco: 3691 });
});

it("atalhos: valor de uma pessoa e divisão igual", async () => {
  render(<FormPagamento falta={2728} pessoas={pessoas} onRegistrar={vi.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: "Bruno" }));
  expect(screen.getByLabelText("Valor a pagar")).toHaveValue("14,19");
  await userEvent.click(screen.getByRole("button", { name: "Mais pessoas" }));
  await userEvent.click(screen.getByRole("button", { name: "÷ 3" }));
  expect(screen.getByLabelText("Valor a pagar")).toHaveValue("9,10"); // 9,10 + 9,09 + 9,09
});

it("cartão não passa do que falta", async () => {
  render(<FormPagamento falta={1000} pessoas={[]} onRegistrar={vi.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: "Crédito" }));
  await userEvent.clear(screen.getByLabelText("Valor a pagar"));
  await userEvent.type(screen.getByLabelText("Valor a pagar"), "20");
  expect(screen.getByRole("alert")).toHaveTextContent("passa do que falta");
  expect(screen.getByRole("button", { name: "Receber" })).toBeDisabled();
});
