import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProvedorIdioma } from "@/i18n";
import { TelaNome } from "./tela-nome";

describe("TelaNome", () => {
  it("mostra restaurante e mesa", () => {
    render(<TelaNome restaurante="Seu Restaurante" mesa={12} pronto onEntrar={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Seu Restaurante" })).toBeInTheDocument();
    expect(screen.getByText("Mesa 12")).toBeInTheDocument();
  });

  it("não deixa entrar sem nome válido", async () => {
    const onEntrar = vi.fn();
    render(<TelaNome restaurante="R" mesa={1} pronto onEntrar={onEntrar} />);
    await userEvent.click(screen.getByRole("button", { name: "Ver cardápio" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Digite seu nome.");
    expect(onEntrar).not.toHaveBeenCalled();
  });

  it("entra com o nome limpo", async () => {
    const onEntrar = vi.fn().mockResolvedValue(null);
    render(<TelaNome restaurante="R" mesa={1} pronto onEntrar={onEntrar} />);
    await userEvent.type(screen.getByLabelText("Seu nome"), "  Ana   Paula ");
    await userEvent.click(screen.getByRole("button", { name: "Ver cardápio" }));
    expect(onEntrar).toHaveBeenCalledWith("Ana Paula");
  });

  it("mostra o erro devolvido pelo servidor", async () => {
    render(<TelaNome restaurante="R" mesa={1} pronto onEntrar={vi.fn().mockResolvedValue("Mesa não encontrada.")} />);
    await userEvent.type(screen.getByLabelText("Seu nome"), "Ana");
    await userEvent.click(screen.getByRole("button", { name: "Ver cardápio" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Mesa não encontrada.");
  });

  it("só libera o botão quando o app terminou de carregar", () => {
    render(<TelaNome restaurante="R" mesa={1} pronto={false} onEntrar={vi.fn()} />);
    expect(screen.getByRole("button", { name: /carregando/i })).toBeDisabled();
  });
});

describe("TelaNome em outro idioma", () => {
  it("mostra textos e erros no idioma do cliente", async () => {
    render(<ProvedorIdioma idioma="en"><TelaNome restaurante="R" mesa={4} pronto onEntrar={vi.fn()} /></ProvedorIdioma>);
    expect(screen.getByText("Table 4")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "See the menu" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Type your name.");
  });
});
