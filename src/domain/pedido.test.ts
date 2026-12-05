import { describe, expect, it } from "vitest";
import { statusInicialPedido } from "./pedido";

describe("statusInicialPedido", () => {
  it("o primeiro pedido da mesa aguarda confirmação", () => {
    expect(statusInicialPedido({ contaConfirmada: false })).toBe("aguardando_confirmacao");
  });

  it("depois da conta confirmada o pedido já entra como realizado", () => {
    expect(statusInicialPedido({ contaConfirmada: true })).toBe("realizado");
  });
});
