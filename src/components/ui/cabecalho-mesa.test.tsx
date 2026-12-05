import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CabecalhoMesa } from "./cabecalho-mesa";

const props = { restaurante: "Seu Restaurante", mesa: 12, cliente: "Ana", onChamarGarcom: () => {} };

describe("CabecalhoMesa", () => {
  it("mostra restaurante, mesa e cliente", () => {
    render(<CabecalhoMesa {...props} />);
    expect(screen.getByText("Seu Restaurante")).toBeInTheDocument();
    expect(screen.getByText("Mesa 12 · Olá, Ana")).toBeInTheDocument();
  });

  it("usa as iniciais quando não há logo", () => {
    render(<CabecalhoMesa {...props} />);
    expect(screen.getByText("SR")).toBeInTheDocument();
  });

  it("chama o garçom", async () => {
    const onChamarGarcom = vi.fn();
    render(<CabecalhoMesa {...props} onChamarGarcom={onChamarGarcom} />);
    await userEvent.click(screen.getByRole("button", { name: "Chamar garçom" }));
    expect(onChamarGarcom).toHaveBeenCalledOnce();
  });
});
