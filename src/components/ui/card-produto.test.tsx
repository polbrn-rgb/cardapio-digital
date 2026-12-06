import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CardProduto } from "./card-produto";

const props = { nome: "Smash duplo", precoCentavos: 3490, onAdicionar: () => {}, onAbrir: () => {} };

describe("CardProduto", () => {
  it("mostra nome e preço formatado", () => {
    render(<CardProduto {...props} />);
    expect(screen.getByRole("heading", { name: "Smash duplo" })).toBeInTheDocument();
    expect(screen.getByText(/34,90/)).toBeInTheDocument();
  });

  it("chama onAdicionar ao tocar no +", async () => {
    const onAdicionar = vi.fn();
    render(<CardProduto {...props} onAdicionar={onAdicionar} />);
    await userEvent.click(screen.getByRole("button", { name: "Adicionar Smash duplo" }));
    expect(onAdicionar).toHaveBeenCalledOnce();
  });

  it("mostra a foto quando existe", () => {
    render(<CardProduto {...props} fotoUrl="/foto.webp" />);
    expect(screen.getByRole("img", { name: "Smash duplo" })).toBeInTheDocument();
  });

  it("sem foto não mostra imagem quebrada", () => {
    render(<CardProduto {...props} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("abre os detalhes ao tocar na foto", async () => {
    const onAbrir = vi.fn();
    render(<CardProduto {...props} onAbrir={onAbrir} />);
    await userEvent.click(screen.getByRole("button", { name: "Ver Smash duplo" }));
    expect(onAbrir).toHaveBeenCalledOnce();
  });
});

describe.each(["lista", "vitrine"] as const)("CardProduto no layout %s", (variante) => {
  it("mostra descrição, preço e as duas ações", async () => {
    const onAbrir = vi.fn();
    const onAdicionar = vi.fn();
    render(<CardProduto {...props} variante={variante} descricao="Dois smash de 90 g" onAbrir={onAbrir} onAdicionar={onAdicionar} />);
    expect(screen.getByRole("heading", { name: "Smash duplo" })).toBeInTheDocument();
    expect(screen.getByText("Dois smash de 90 g")).toBeInTheDocument();
    expect(screen.getByText(/34,90/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ver Smash duplo" }));
    await userEvent.click(screen.getByRole("button", { name: "Adicionar Smash duplo" }));
    expect(onAbrir).toHaveBeenCalledOnce();
    expect(onAdicionar).toHaveBeenCalledOnce();
  });
});
