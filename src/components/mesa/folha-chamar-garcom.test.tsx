import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FolhaChamarGarcom } from "./folha-chamar-garcom";

describe("FolhaChamarGarcom", () => {
  it("explica o que vai acontecer", () => {
    render(<FolhaChamarGarcom mesa={12} onChamar={vi.fn()} onCancelar={vi.fn()} />);
    expect(screen.getByText("Alguém da equipe vai até a mesa 12.")).toBeInTheDocument();
  });

  it("só chama quando o cliente confirma", async () => {
    const onChamar = vi.fn();
    render(<FolhaChamarGarcom mesa={12} onChamar={onChamar} onCancelar={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Sim, chamar" }));
    expect(onChamar).toHaveBeenCalledOnce();
  });

  it("cancelar não chama o garçom", async () => {
    const onChamar = vi.fn();
    const onCancelar = vi.fn();
    render(<FolhaChamarGarcom mesa={12} onChamar={onChamar} onCancelar={onCancelar} />);
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancelar).toHaveBeenCalledOnce();
    expect(onChamar).not.toHaveBeenCalled();
  });
});
