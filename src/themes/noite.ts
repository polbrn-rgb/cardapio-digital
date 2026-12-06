import type { Tema } from "./tema";

export const noite: Tema = {
  id: "noite",
  nome: "Noite",
  descricao: "Escuro e elegante, com fotos grandes. Bom para bares e jantares.",
  estilo: { cartao: "vitrine", chips: "contorno", manchete: ["Carta da", "noite"] },
  fontes: { corpo: "var(--f-manrope)", titulo: "var(--f-cormorant)" },
  cores: {
    fundo: "#121110",
    superficie: "#24201C",
    texto: "#F3EEE6",
    textoSuave: "#A39A8E",
    destaque: "#C9A45C",
    sobreDestaque: "#121110",
    escuro: "#F3EEE6",
    sobreEscuro: "#121110",
    placeholder: "#4A4238",
    linha: "#3A342C",
  },
  raio: { card: "20px", controle: "999px" },
};
