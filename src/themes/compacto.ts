import type { Tema } from "./tema";

export const compacto: Tema = {
  id: "compacto",
  nome: "Compacto",
  descricao: "Lista densa com miniaturas: muitos itens por tela. Bom para cardápios longos e self-service.",
  estilo: { cartao: "compacto", chips: "contorno" },
  fontes: { corpo: "var(--f-inter)", titulo: "var(--f-inter)" },
  cores: {
    fundo: "#F8FAFC",
    superficie: "#EEF2F6",
    texto: "#0F172A",
    textoSuave: "#475569",
    destaque: "#0E7490",
    sobreDestaque: "#FFFFFF",
    escuro: "#0F172A",
    sobreEscuro: "#F8FAFC",
    placeholder: "#CBD5E1",
    linha: "#E2E8F0",
  },
  raio: { card: "12px", controle: "10px" },
};
