import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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

describe("CabecalhoMesa com status", () => {
  it("a logo vira botão que abre o status", async () => {
    const onAbrirStatus = vi.fn();
    render(<CabecalhoMesa restaurante="Casa Nova" mesa={1} cliente="Ana" novidade onAbrirStatus={onAbrirStatus} />);
    await userEvent.click(screen.getByRole("button", { name: "Ver o status de Casa Nova" }));
    expect(onAbrirStatus).toHaveBeenCalledOnce();
  });

  it("com novidade, um anel na cor da marca gira em volta da logo; depois de visto, anel parado e discreto", () => {
    const { rerender } = render(<CabecalhoMesa restaurante="Casa Nova" mesa={1} cliente="Ana" novidade onAbrirStatus={vi.fn()} />);
    const botao = () => screen.getByRole("button", { name: "Ver o status de Casa Nova" });
    const anel = () => botao().querySelector("[data-anel-status]");
    expect(anel()?.className).toContain("animate-[girar");
    rerender(<CabecalhoMesa restaurante="Casa Nova" mesa={1} cliente="Ana" novidade={false} onAbrirStatus={vi.fn()} />);
    expect(anel()).toBeNull();
    expect(botao().querySelector("div")?.className).toContain("ring-linha");
  });

  it("sem status, a logo não é botão", () => {
    render(<CabecalhoMesa restaurante="Casa Nova" mesa={1} cliente="Ana" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
