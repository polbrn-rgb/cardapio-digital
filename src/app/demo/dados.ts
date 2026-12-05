import type { Categoria, Produto } from "@/domain/tipos";

/** Dados de exemplo só para a demonstração. */
export const categorias: Categoria[] = [
  { id: "lanches", nome: "Lanches" },
  { id: "porcoes", nome: "Porções" },
  { id: "bebidas", nome: "Bebidas" },
  { id: "doces", nome: "Doces" },
];

const produto = (id: string, categoriaId: string, nome: string, precoCentavos: number): Produto => ({
  id, categoriaId, nome, precoCentavos, ativo: true,
});

export const produtos: Produto[] = [
  produto("1", "lanches", "Smash duplo da casa", 3490),
  produto("2", "lanches", "Frango crocante", 2990),
  produto("3", "lanches", "Veggie de grão-de-bico", 3190),
  produto("4", "lanches", "Cheddar & bacon", 3690),
  produto("5", "porcoes", "Batata rústica", 2490),
  produto("6", "porcoes", "Onion rings", 2290),
  produto("7", "bebidas", "Suco de laranja", 1190),
  produto("8", "bebidas", "Limonada suíça", 1290),
  produto("9", "doces", "Brownie com sorvete", 1890),
  produto("10", "doces", "Milkshake de Ovomaltine", 2190),
];
