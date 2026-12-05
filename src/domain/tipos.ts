/** Valores em dinheiro são sempre centavos (inteiro). */
export type Centavos = number;

export interface Adicional {
  id: string;
  nome: string;
  precoCentavos: Centavos;
}

export interface ItemCarrinho {
  produtoId: string;
  nome: string;
  precoCentavos: Centavos;
  qtd: number;
  adicionais: Adicional[];
  obs?: string;
}

/** Item já pedido, com quem pediu (celular + nome). */
export interface ItemConta extends ItemCarrinho {
  guestId: string;
  nomeCliente: string;
}
