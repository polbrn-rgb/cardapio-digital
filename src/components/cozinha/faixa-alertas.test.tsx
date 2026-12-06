import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FaixaAlertas } from "./faixa-alertas";

const agora = new Date("2026-12-06T20:00:00Z");
const alertas = [
  { id: "a1", mesa: 3, cliente: "Ana", tipo: "garcom" as const, criadoEm: "2026-12-06T19:58:00Z" },
  { id: "a2", mesa: 7, tipo: "conta" as const, criadoEm: "2026-12-06T19:59:30Z" },
];

describe("FaixaAlertas", () => {
  it("sem chamados não aparece", () => {
    const { container } = render(<FaixaAlertas alertas={[]} agora={agora} onAtender={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("mostra cada chamado com mesa, tipo e tempo", () => {
    render(<FaixaAlertas alertas={alertas} agora={agora} onAtender={vi.fn()} />);
    const faixa = screen.getByRole("region", { name: "Chamados das mesas" });
    expect(faixa).toHaveTextContent("Mesa 3");
    expect(faixa).toHaveTextContent("Garçom");
    expect(faixa).toHaveTextContent("2 min");
    expect(faixa).toHaveTextContent("Mesa 7");
    expect(faixa).toHaveTextContent("Conta");
  });

  it("marca como atendido", async () => {
    const onAtender = vi.fn();
    render(<FaixaAlertas alertas={alertas} agora={agora} onAtender={onAtender} />);
    await userEvent.click(screen.getByRole("button", { name: "Atendido: mesa 7 (Conta)" }));
    expect(onAtender).toHaveBeenCalledWith("a2");
  });
});
