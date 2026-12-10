import type { Tema } from "./tema";

export const cartoes: Tema = {
  id: "cartoes",
  nome: "Cartões",
  descricao: "Cartões com o primeiro prato em destaque. Bom para delivery, pizzarias e hamburguerias.",
  estilo: { cartao: "cartoes", chips: "pilula" },
  fontes: { corpo: "var(--f-manrope)", titulo: "var(--f-jakarta)" },
  cores: {
    fundo: "#FFFFFF",
    superficie: "#E4EBE0",
    texto: "#17211A",
    textoSuave: "#4D5B50",
    destaque: "#15803D",
    sobreDestaque: "#FFFFFF",
    escuro: "#17211A",
    sobreEscuro: "#F3F6F1",
    placeholder: "#AEBBAF",
    linha: "#D8E1D4",
  },
  raio: { card: "22px", controle: "14px" },
};
