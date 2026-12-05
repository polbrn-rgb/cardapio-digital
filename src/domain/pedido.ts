export type StatusPedido = "aguardando_confirmacao" | "realizado";

/** O 1º pedido de cada mesa precisa ser confirmado pela cozinha ou pelo garçom. */
export function statusInicialPedido(conta: { contaConfirmada: boolean }): StatusPedido {
  return conta.contaConfirmada ? "realizado" : "aguardando_confirmacao";
}
