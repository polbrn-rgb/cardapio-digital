import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CartaoRestaurante } from "./cartao-restaurante";
import { NovoRestaurante } from "./novo-restaurante";

const bar = { slug: "bar", nome: "Bar do Zé", adminEmail: "ze@x.com", assinatura: { pagoAte: "2026-12-08", bloqueado: false } };

describe("CartaoRestaurante", () => {
  it("mostra a situação da mensalidade e pede confirmação antes de registrar pagamento", async () => {
    const onPagar = vi.fn();
    render(<CartaoRestaurante restaurante={bar} hoje="2026-12-10" onPagar={onPagar} onBloquear={vi.fn()} onNovaSenha={vi.fn()} />);
    expect(screen.getByText("Atrasada há 2 dias")).toBeInTheDocument();
    expect(screen.getByText("Pago até 08/12/2026")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "+1 mês pago" }));
    expect(onPagar).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Confirmar pagamento" }));
    expect(onPagar).toHaveBeenCalled();
  });

  it("bloqueado mostra Desbloquear", async () => {
    const onBloquear = vi.fn();
    render(<CartaoRestaurante restaurante={{ ...bar, assinatura: { pagoAte: null, bloqueado: true } }} hoje="2026-12-10" onPagar={vi.fn()} onBloquear={onBloquear} onNovaSenha={vi.fn()} />);
    expect(screen.getByText("Bloqueada")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Desbloquear" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onBloquear).toHaveBeenCalledWith(false);
  });
});

describe("NovoRestaurante", () => {
  it("sugere o endereço a partir do nome e envia tudo", async () => {
    const onCriar = vi.fn().mockResolvedValue(true);
    render(<NovoRestaurante vencimentoPadrao="2027-01-10" onCriar={onCriar} />);
    await userEvent.type(screen.getByLabelText("Nome do restaurante"), "Pizzaria São João");
    expect(screen.getByLabelText("Endereço (/r/…)")).toHaveValue("pizzaria-sao-joao");
    await userEvent.type(screen.getByLabelText("E-mail do administrador"), "joao@x.com");
    await userEvent.click(screen.getByRole("button", { name: "Criar restaurante" }));
    expect(onCriar).toHaveBeenCalledWith({ nome: "Pizzaria São João", slug: "pizzaria-sao-joao", email: "joao@x.com", pagoAte: "2027-01-10" });
  });
});
