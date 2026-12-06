import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { chaveItem } from "@/domain/item";
import type { ItemCarrinho } from "@/domain/tipos";
import { FolhaCarrinho } from "./folha-carrinho";

const suco: ItemCarrinho = { produtoId: "7", nome: "Suco", precoCentavos: 1190, qtd: 2, adicionais: [], obs: "sem gelo" };

describe("FolhaCarrinho", () => {
  it("lista os itens com observação e o total", () => {
    render(<FolhaCarrinho itens={[suco]} enviando={false} onAlterarQtd={vi.fn()} onEnviar={vi.fn()} />);
    expect(screen.getByText("sem gelo")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /enviar pedido/i })).toHaveTextContent(/23,80/);
  });

  it("altera a quantidade e envia", async () => {
    const onAlterarQtd = vi.fn();
    const onEnviar = vi.fn();
    render(<FolhaCarrinho itens={[suco]} enviando={false} onAlterarQtd={onAlterarQtd} onEnviar={onEnviar} />);
    await userEvent.click(screen.getByRole("button", { name: "Diminuir Suco" }));
    expect(onAlterarQtd).toHaveBeenCalledWith(chaveItem(suco), 1);
    await userEvent.click(screen.getByRole("button", { name: /enviar pedido/i }));
    expect(onEnviar).toHaveBeenCalledOnce();
  });

  it("bloqueia o botão enquanto envia", () => {
    render(<FolhaCarrinho itens={[suco]} enviando onAlterarQtd={vi.fn()} onEnviar={vi.fn()} />);
    expect(screen.getByRole("button", { name: /enviando/i })).toBeDisabled();
  });
});
