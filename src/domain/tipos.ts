/** Valores em dinheiro são sempre centavos (inteiro). */
export type Centavos = number;

export interface Adicional {
  id: string;
  nome: string;
  precoCentavos: Centavos;
  /** Com grupo, é uma opção de combo (escolha obrigatória de 1 por grupo); sem grupo, é um extra opcional. */
  grupo?: string;
  /** Sabor do produto (ex.: Laranja). O preço é o extra sobre o preço do produto. */
  sabor?: boolean;
  /** Sabor que acabou: aparece, mas não dá para escolher. */
  esgotado?: boolean;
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

export interface Produto {
  id: string;
  categoriaId: string;
  nome: string;
  descricao?: string;
  precoCentavos: Centavos;
  fotoUrl?: string;
  ativo: boolean;
  adicionais?: Adicional[];
  /** Quantos sabores o cliente pode escolher (padrão 1). */
  maxSabores?: number;
}

export interface Categoria {
  id: string;
  nome: string;
}

/** Produto como o admin envia para salvar (adicionais sem id são novos). */
export interface AdicionalEditado {
  id?: string;
  nome: string;
  precoCentavos: Centavos;
  grupo?: string;
  sabor?: boolean;
  esgotado?: boolean;
}

export interface ProdutoEditado {
  id?: string;
  categoriaId: string;
  nome: string;
  descricao?: string;
  precoCentavos: Centavos;
  fotoUrl?: string;
  ativo: boolean;
  adicionais: AdicionalEditado[];
  maxSabores?: number;
}
