import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CabecalhoMesa } from "./cabecalho-mesa";

const props = { restaurante: "Seu Restaurante", mesa: 12, cliente: "Ana" };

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

  it("não tem mais o botão do garçom (ele fica ao lado da conta)", () => {
    render(<CabecalhoMesa {...props} />);
    expect(screen.queryByRole("button", { name: "Chamar garçom" })).toBeNull();
  });
});

describe("CabecalhoMesa com logo", () => {
  it("mostra a logo no lugar das iniciais", () => {
    const { container } = render(<CabecalhoMesa restaurante="Casa Nova" logoUrl="https://x/logo.webp" mesa={1} cliente="Ana" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("https://x/logo.webp");
    expect(screen.queryByText("CN")).toBeNull();
  });

  it("a logo fica numa bola com anel na cor da marca", () => {
    const { container } = render(<CabecalhoMesa restaurante="Casa Nova" mesa={1} cliente="Ana" />);
    const bola = container.querySelector("header > div");
    expect(bola?.className).toContain("rounded-full");
    expect(bola?.className).toContain("ring-destaque");
  });
});
