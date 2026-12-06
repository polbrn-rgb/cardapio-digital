import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TelaLogin } from "./tela-login";

describe("TelaLogin", () => {
  it("envia e-mail e senha", async () => {
    const onEntrar = vi.fn().mockResolvedValue(null);
    render(<TelaLogin onEntrar={onEntrar} />);
    await userEvent.type(screen.getByLabelText("E-mail"), "cozinha@restaurante.com");
    await userEvent.type(screen.getByLabelText("Senha"), "segredo123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(onEntrar).toHaveBeenCalledWith("cozinha@restaurante.com", "segredo123");
  });

  it("mostra o erro do login", async () => {
    render(<TelaLogin onEntrar={vi.fn().mockResolvedValue("E-mail ou senha incorretos.")} />);
    await userEvent.type(screen.getByLabelText("E-mail"), "a@b.com");
    await userEvent.type(screen.getByLabelText("Senha"), "x");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");
  });
});
