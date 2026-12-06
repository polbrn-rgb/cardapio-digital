import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TelaEsqueci } from "./tela-esqueci";
import { TelaLogin } from "./tela-login";
import { TelaNovaSenha } from "./tela-nova-senha";

describe("TelaNovaSenha", () => {
  it("no 1º login explica que a senha provisória precisa ser trocada", () => {
    render(<TelaNovaSenha obrigatoria onSalvar={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Crie a sua senha" })).toBeInTheDocument();
    expect(screen.getByText(/senha provisória/)).toBeInTheDocument();
  });

  it("envia as duas senhas e mostra o erro", async () => {
    const onSalvar = vi.fn().mockResolvedValue("As duas senhas não são iguais.");
    render(<TelaNovaSenha obrigatoria={false} onSalvar={onSalvar} />);
    await userEvent.type(screen.getByLabelText("Nova senha"), "cozinha2027");
    await userEvent.type(screen.getByLabelText("Repita a nova senha"), "cozinha2028");
    await userEvent.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect(onSalvar).toHaveBeenCalledWith("cozinha2027", "cozinha2028");
    expect(screen.getByRole("alert")).toHaveTextContent("As duas senhas não são iguais.");
  });
});

describe("TelaEsqueci", () => {
  it("envia o e-mail e mostra a mesma resposta para qualquer e-mail", async () => {
    const onEnviar = vi.fn().mockResolvedValue(undefined);
    render(<TelaEsqueci expirado={false} onEnviar={onEnviar} />);
    await userEvent.type(screen.getByLabelText("E-mail"), "ze@x.com");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));
    expect(onEnviar).toHaveBeenCalledWith("ze@x.com");
    expect(screen.getByRole("status")).toHaveTextContent("Se esse e-mail tiver acesso");
  });

  it("avisa quando o link do e-mail expirou", () => {
    render(<TelaEsqueci expirado onEnviar={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent("expirou");
  });
});

describe("TelaLogin", () => {
  it("tem o link de esqueci minha senha", () => {
    render(<TelaLogin onEntrar={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Esqueci minha senha" })).toHaveAttribute("href", "/equipe/esqueci");
  });
});
