import type { Tema } from "./tema";

export const bistro: Tema = {
  id: "bistro",
  nome: "Bistrô",
  descricao: "Tons quentes e lista com descrição. Bom para restaurantes à la carte.",
  estilo: { cartao: "lista", chips: "sublinhado", manchete: ["Olá, {nome}.", "O que vai ser hoje?"] },
  fontes: { corpo: "var(--f-inter)", titulo: "var(--f-fraunces)" },
  cores: {
    fundo: "#F6F1EA",
    superficie: "#EEE5D9",
    texto: "#2A211C",
    textoSuave: "#6B5D52",
    destaque: "#B4532A",
    sobreDestaque: "#FFFFFF",
    escuro: "#2A211C",
    sobreEscuro: "#F6F1EA",
    placeholder: "#A8927B",
    linha: "#E6DCCF",
  },
  raio: { card: "16px", controle: "14px" },
};
