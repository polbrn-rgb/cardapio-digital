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

  it("deixa claro, com texto visível, que o sino chama o garçom", () => {
    render(<CabecalhoMesa {...props} />);
    expect(screen.getByRole("button", { name: "Chamar garçom" })).toHaveTextContent("Garçom");
  });
});

describe("CabecalhoMesa com logo", () => {
  it("mostra a logo no lugar das iniciais", () => {
    const { container } = render(<CabecalhoMesa restaurante="Casa Nova" logoUrl="https://x/logo.webp" mesa={1} cliente="Ana" onChamarGarcom={vi.fn()} />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("https://x/logo.webp");
    expect(screen.queryByText("CN")).toBeNull();
  });
});
