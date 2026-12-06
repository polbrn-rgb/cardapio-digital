import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Produto } from "@/domain/tipos";
import { FolhaProduto } from "./folha-produto";

const smash: Produto = {
  id: "1", categoriaId: "l", nome: "Smash", descricao: "Dois smash de 90 g.", precoCentavos: 3490, ativo: true,
  adicionais: [{ id: "bacon", nome: "Bacon", precoCentavos: 500 }],
};

describe("FolhaProduto", () => {
  it("mostra a descrição e o preço no botão", () => {
    render(<FolhaProduto produto={smash} onAdicionar={vi.fn()} />);
    expect(screen.getByText("Dois smash de 90 g.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /adicionar/i })).toHaveTextContent(/34,90/);
  });

  it("soma adicionais e quantidade e devolve o item montado", async () => {
    const onAdicionar = vi.fn();
    render(<FolhaProduto produto={smash} onAdicionar={onAdicionar} />);
    await userEvent.click(screen.getByRole("checkbox", { name: /Bacon/ }));
    await userEvent.click(screen.getByRole("button", { name: "Aumentar quantidade" }));
    await userEvent.type(screen.getByLabelText("Observação"), "sem cebola");
    const botao = screen.getByRole("button", { name: /adicionar/i });
    expect(botao).toHaveTextContent(/79,80/);
    await userEvent.click(botao);
    expect(onAdicionar).toHaveBeenCalledWith({
      produtoId: "1", nome: "Smash", precoCentavos: 3490, qtd: 2,
      adicionais: [{ id: "bacon", nome: "Bacon", precoCentavos: 500 }], obs: "sem cebola",
    });
  });

  it("não deixa a quantidade ficar abaixo de 1", () => {
    render(<FolhaProduto produto={smash} onAdicionar={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Diminuir quantidade" })).toBeDisabled();
  });
});

describe("FolhaProduto sem observações", () => {
  it("esconde o campo quando o restaurante desligou a opção", () => {
    render(<FolhaProduto produto={smash} onAdicionar={vi.fn()} observacoes={false} />);
    expect(screen.queryByLabelText("Observação")).toBeNull();
  });
});
