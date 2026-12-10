import type { Tema } from "./tema";

/** Marca Zero Espera: telas da equipe, login e painel da plataforma. O cardápio do cliente usa o tema do restaurante. */
export const marcaZeroEspera: Pick<Tema, "fontes" | "cores" | "raio"> = {
  fontes: { corpo: "var(--f-dm-sans)", titulo: "var(--f-oswald)" },
  cores: {
    fundo: "#FFFFFF",
    superficie: "#EAE2D6",
    texto: "#191816",
    textoSuave: "#4F483F",
    // Terracota escurecido: o #C85E2B do site não tem contraste AA para texto pequeno.
    destaque: "#9E4318",
    sobreDestaque: "#FFFFFF",
    escuro: "#191816",
    sobreEscuro: "#F9F6F0",
    placeholder: "#C9BDAC",
    linha: "#DFD5C6",
  },
  raio: { card: "16px", controle: "12px" },
};
