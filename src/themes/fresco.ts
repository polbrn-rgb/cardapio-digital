import type { Tema } from "./tema";

export const fresco: Tema = {
  id: "fresco",
  nome: "Fresco",
  descricao: "Claro e direto, com fotos em grade. Bom para lanchonetes e cafés.",
  estilo: { cartao: "grade", chips: "pilula", manchete: ["Peça direto", "da sua mesa."] },
  fontes: { corpo: "var(--f-jakarta)", titulo: "var(--f-jakarta)" },
  cores: {
    fundo: "#FFFFFF",
    superficie: "#F4F4F2",
    texto: "#141414",
    textoSuave: "#6B6B6B",
    destaque: "#C2410C",
    sobreDestaque: "#FFFFFF",
    escuro: "#141414",
    sobreEscuro: "#FFFFFF",
    placeholder: "#C9C9C4",
    linha: "#EDEDEA",
  },
  raio: { card: "20px", controle: "14px" },
};
