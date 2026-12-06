import type { Categoria, Produto } from "@/domain/tipos";

/** Mesmo cardápio de supabase/seed/demo.sql, para testes e uso sem banco. */
export const categoriasDemo: Categoria[] = [
  { id: "lanches", nome: "Lanches" },
  { id: "porcoes", nome: "Porções" },
  { id: "bebidas", nome: "Bebidas" },
  { id: "doces", nome: "Doces" },
  { id: "combos", nome: "Combos" },
];

const p = (id: string, categoriaId: string, nome: string, precoCentavos: number, descricao: string,
  adicionais: Produto["adicionais"] = []): Produto => ({ id, categoriaId, nome, precoCentavos, descricao, ativo: true, adicionais });

export const produtosDemo: Produto[] = [
  p("1", "lanches", "Smash duplo da casa", 3490, "Dois smash de 90 g, cheddar, cebola caramelizada e molho da casa.", [
    { id: "1-bacon", nome: "Bacon", precoCentavos: 500 },
    { id: "1-cheddar", nome: "Cheddar extra", precoCentavos: 400 },
  ]),
  p("2", "lanches", "Frango crocante", 2990, "Sobrecoxa empanada, salada de repolho e maionese de ervas.", [
    { id: "2-queijo", nome: "Queijo prato", precoCentavos: 400 },
  ]),
  p("3", "lanches", "Veggie de grão-de-bico", 3190, "Hambúrguer de grão-de-bico, rúcula, tomate e molho de iogurte."),
  p("4", "lanches", "Cheddar & bacon", 3690, "Blend de 160 g, cheddar cremoso e bacon crocante.", [
    { id: "4-bacon", nome: "Bacon extra", precoCentavos: 500 },
  ]),
  p("5", "porcoes", "Batata rústica", 2490, "Com alecrim e páprica. Serve 2 pessoas."),
  p("6", "porcoes", "Onion rings", 2290, "Anéis de cebola empanados com molho barbecue."),
  p("7", "bebidas", "Suco de laranja", 1190, "400 ml, feito na hora."),
  p("8", "bebidas", "Limonada suíça", 1290, "400 ml."),
  p("9", "doces", "Brownie com sorvete", 1890, "Brownie de chocolate meio amargo e sorvete de creme."),
  p("10", "doces", "Milkshake de Ovomaltine", 2190, "400 ml."),
  p("11", "combos", "Combo Smash", 4990, "Smash duplo, acompanhamento e bebida.", [
    { id: "11-batata", nome: "Batata rústica", precoCentavos: 0, grupo: "Acompanhamento" },
    { id: "11-onion", nome: "Onion rings", precoCentavos: 0, grupo: "Acompanhamento" },
    { id: "11-suco", nome: "Suco de laranja", precoCentavos: 0, grupo: "Bebida" },
    { id: "11-limonada", nome: "Limonada suíça", precoCentavos: 200, grupo: "Bebida" },
    { id: "11-natural", nome: "Suco natural", precoCentavos: 0, grupo: "Bebida" },
    { id: "11-bacon", nome: "Bacon", precoCentavos: 500 },
  ]),
  { ...p("12", "bebidas", "Suco natural", 1190, "500 ml. Escolha até 2 sabores.", [
    { id: "12-laranja", nome: "Laranja", precoCentavos: 0, sabor: true },
    { id: "12-morango", nome: "Morango", precoCentavos: 200, sabor: true },
    { id: "12-abacaxi", nome: "Abacaxi com hortelã", precoCentavos: 0, sabor: true },
    { id: "12-maracuja", nome: "Maracujá", precoCentavos: 0, sabor: true, esgotado: true },
  ]), maxSabores: 2 },
];
