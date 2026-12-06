import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EditorProduto } from "./editor-produto";

vi.mock("@/app/r/[slug]/admin/acoes", () => ({ enviarFoto: vi.fn() }));

const categorias = [{ id: "c1", nome: "Lanches" }, { id: "c2", nome: "Bebidas" }];
const produto = { id: "p1", categoriaId: "c1", nome: "Burger", precoCentavos: 3490, ativo: true, adicionais: [{ id: "a1", nome: "Bacon", precoCentavos: 500 }] };

function renderizar(extra: Partial<Parameters<typeof EditorProduto>[0]> = {}) {
  const onSalvar = vi.fn().mockResolvedValue(true);
  const onErro = vi.fn();
  render(<EditorProduto slug="demo" categoriaInicial="c2" categorias={categorias} onSalvar={onSalvar} onErro={onErro} {...extra} />);
  return { onSalvar, onErro };
}

describe("EditorProduto", () => {
  it("cria produto novo convertendo o preço para centavos", async () => {
    const { onSalvar } = renderizar();
    await userEvent.type(screen.getByLabelText("Nome"), "Suco verde");
    await userEvent.type(screen.getByLabelText("Preço (R$)"), "12,50");
    await userEvent.click(screen.getByRole("button", { name: "+ Adicional" }));
    await userEvent.type(screen.getByLabelText("Nome do adicional 1"), "Gengibre");
    await userEvent.type(screen.getByLabelText("Preço do adicional 1"), "2");
    await userEvent.click(screen.getByRole("button", { name: "Salvar produto" }));
    expect(onSalvar).toHaveBeenCalledWith({
      categoriaId: "c2", nome: "Suco verde", descricao: undefined, precoCentavos: 1250, fotoUrl: undefined, ativo: true,
      adicionais: [{ nome: "Gengibre", precoCentavos: 200 }], maxSabores: 1,
    });
  });

  it("edita produto existente: marca esgotado e remove adicional", async () => {
    const { onSalvar } = renderizar({ produto });
    expect(screen.getByLabelText("Preço (R$)")).toHaveValue("34,90");
    await userEvent.click(screen.getByLabelText(/^Disponível/));
    await userEvent.click(screen.getByRole("button", { name: "Remover adicional 1" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar produto" }));
    expect(onSalvar).toHaveBeenCalledWith(expect.objectContaining({ id: "p1", ativo: false, adicionais: [] }));
  });

  it("avisa o erro e não salva com preço inválido", async () => {
    const { onSalvar, onErro } = renderizar();
    await userEvent.type(screen.getByLabelText("Nome"), "X");
    await userEvent.type(screen.getByLabelText("Preço (R$)"), "abc");
    await userEvent.click(screen.getByRole("button", { name: "Salvar produto" }));
    expect(onErro).toHaveBeenCalledWith("Preço inválido. Ex.: 34,90");
    expect(onSalvar).not.toHaveBeenCalled();
  });

  it("excluir pede confirmação", async () => {
    const onExcluir = vi.fn();
    renderizar({ produto, onExcluir });
    await userEvent.click(screen.getByRole("button", { name: "Excluir produto" }));
    await userEvent.click(screen.getByRole("button", { name: "Toque de novo para excluir" }));
    expect(onExcluir).toHaveBeenCalledOnce();
  });

  it("cadastra sabores com o mesmo preço; Enter já abre o próximo", async () => {
    const { onSalvar } = renderizar();
    await userEvent.type(screen.getByLabelText("Nome"), "Suco natural");
    await userEvent.type(screen.getByLabelText("Preço (R$)"), "10");
    expect(screen.queryByText("Preço diferente por sabor")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "+ Sabor" }));
    await userEvent.type(screen.getByLabelText("Sabor 1"), "Laranja{Enter}");
    await userEvent.type(screen.getByLabelText("Sabor 2"), "Uva");
    expect(screen.queryByLabelText("Preço do sabor 1")).toBeNull();
    await userEvent.click(screen.getByLabelText("Esgotado: sabor 2"));
    await userEvent.click(screen.getByRole("button", { name: "Salvar produto" }));
    expect(onSalvar).toHaveBeenCalledWith(expect.objectContaining({ precoCentavos: 1000, maxSabores: 1, adicionais: [
      { nome: "Laranja", precoCentavos: 0, sabor: true }, { nome: "Uva", precoCentavos: 0, sabor: true, esgotado: true },
    ] }));
  });

  it("preço por sabor esconde o preço do produto e deixa escolher vários sabores", async () => {
    const { onSalvar } = renderizar();
    await userEvent.type(screen.getByLabelText("Nome"), "Açaí");
    await userEvent.type(screen.getByLabelText("Preço (R$)"), "10");
    await userEvent.click(screen.getByRole("button", { name: "+ Sabor" }));
    await userEvent.type(screen.getByLabelText("Sabor 1"), "Morango{Enter}Kiwi");
    await userEvent.click(screen.getByLabelText(/Preço diferente por sabor/));
    expect(screen.queryByLabelText("Preço (R$)")).toBeNull();
    expect(screen.getByLabelText("Preço do sabor 1")).toHaveValue("10");
    await userEvent.clear(screen.getByLabelText("Preço do sabor 2"));
    await userEvent.type(screen.getByLabelText("Preço do sabor 2"), "12");
    await userEvent.click(screen.getByRole("button", { name: "Mais sabores por pedido" }));
    expect(screen.getByRole("button", { name: "Mais sabores por pedido" })).toBeDisabled(); // só há 2 sabores
    expect(screen.getByText(/cobra o preço do sabor mais caro/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar produto" }));
    expect(onSalvar).toHaveBeenCalledWith(expect.objectContaining({ precoCentavos: 1000, maxSabores: 2, adicionais: [
      { nome: "Morango", precoCentavos: 0, sabor: true }, { nome: "Kiwi", precoCentavos: 200, sabor: true },
    ] }));
  });
});
