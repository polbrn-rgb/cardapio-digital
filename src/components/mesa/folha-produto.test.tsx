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

  it("o exemplo da observação serve para qualquer produto (comida, bebida ou doce)", () => {
    render(<FolhaProduto produto={smash} onAdicionar={vi.fn()} />);
    expect(screen.getByLabelText("Observação")).toHaveAttribute("placeholder", "Ex.: tirar ou trocar algum item");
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

  it("combo: exige uma opção por grupo antes de adicionar e manda as escolhas no item", async () => {
    const combo: Produto = { ...smash, adicionais: [
      { id: "suco", nome: "Suco", precoCentavos: 0, grupo: "Bebida" },
      { id: "limonada", nome: "Limonada", precoCentavos: 200, grupo: "Bebida" },
      { id: "bacon", nome: "Bacon", precoCentavos: 500 },
    ] };
    const onAdicionar = vi.fn();
    render(<FolhaProduto produto={combo} onAdicionar={onAdicionar} />);
    const botao = screen.getByRole("button", { name: /Escolha: Bebida/ });
    expect(botao).toBeDisabled();
    await userEvent.click(screen.getByRole("radio", { name: /Suco/ }));
    await userEvent.click(screen.getByRole("radio", { name: /Limonada/ })); // troca: só 1 por grupo
    expect(screen.getByRole("button", { name: /adicionar/i })).toHaveTextContent(/36,90/);
    await userEvent.click(screen.getByRole("button", { name: /adicionar/i }));
    expect(onAdicionar.mock.calls[0][0].adicionais).toEqual([{ id: "limonada", nome: "Limonada", precoCentavos: 200, grupo: "Bebida" }]);
  });
});

describe("FolhaProduto com sabores", () => {
  const sabor = (id: string, nome: string, precoCentavos = 0, esgotado = false) => ({ id, nome, precoCentavos, sabor: true, ...(esgotado && { esgotado }) });
  const suco: Produto = {
    id: "7", categoriaId: "b", nome: "Suco natural", precoCentavos: 1000, ativo: true,
    adicionais: [sabor("l", "Laranja"), sabor("m", "Morango", 250), sabor("u", "Uva", 0, true)],
  };

  it("pede 1 sabor, não deixa escolher o esgotado e cobra a diferença do sabor", async () => {
    const onAdicionar = vi.fn();
    render(<FolhaProduto produto={suco} onAdicionar={onAdicionar} />);
    expect(screen.getByRole("group", { name: /Sabor/ })).toHaveTextContent("Escolha 1");
    expect(screen.getByRole("button", { name: "Escolha: Sabor" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: /Uva/ })).toBeDisabled();
    expect(screen.getByText("Esgotado")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: /Morango/ }));
    await userEvent.click(screen.getByRole("button", { name: /adicionar/i }));
    expect(onAdicionar.mock.calls[0][0].adicionais).toEqual([sabor("m", "Morango", 250)]);
  });

  it("com vários sabores, limita a escolha e cobra só o mais caro", async () => {
    const onAdicionar = vi.fn();
    render(<FolhaProduto produto={{ ...suco, maxSabores: 2, adicionais: [...suco.adicionais!, sabor("k", "Kiwi", 100)] }} onAdicionar={onAdicionar} />);
    expect(screen.getByRole("group", { name: /Sabor/ })).toHaveTextContent("Escolha até 2");
    await userEvent.click(screen.getByRole("checkbox", { name: /Morango/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /Kiwi/ }));
    expect(screen.getByRole("checkbox", { name: /Laranja/ })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: /adicionar/i }));
    expect(onAdicionar.mock.calls[0][0].adicionais.map((a: { id: string; precoCentavos: number }) => [a.id, a.precoCentavos])).toEqual([["m", 250], ["k", 0]]);
  });

  it("combo: a opção que cita um produto com sabores abre os sabores dele logo abaixo", async () => {
    const combo: Produto = { ...smash, id: "c", nome: "Combo", adicionais: [
      { id: "o-suco", nome: "Jarra de suco natural", precoCentavos: 0, grupo: "Bebida" },
      { id: "o-agua", nome: "Água", precoCentavos: 0, grupo: "Bebida" },
    ] };
    const onAdicionar = vi.fn();
    render(<FolhaProduto produto={combo} produtos={[suco, combo]} onAdicionar={onAdicionar} />);
    expect(screen.queryByRole("group", { name: /Sabor/ })).toBeNull();
    await userEvent.click(screen.getByRole("radio", { name: /suco natural/ }));
    expect(screen.getByRole("group", { name: /Sabor · Suco natural/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Escolha: Sabor · Suco natural" })).toBeDisabled();
    await userEvent.click(screen.getByRole("radio", { name: /Morango/ }));
    expect(screen.getByRole("button", { name: /adicionar/i })).toHaveTextContent(/37,40/);
    await userEvent.click(screen.getByRole("radio", { name: /Água/ })); // trocou: some o sabor e não cobra mais
    expect(screen.queryByRole("group", { name: /Sabor/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /adicionar/i }));
    expect(onAdicionar.mock.calls[0][0].adicionais.map((a: { id: string }) => a.id)).toEqual(["o-agua"]);
  });
});
