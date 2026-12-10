import { contraste, paletaDaMarca } from "./paleta";

export type TemaId = "fresco" | "bistro" | "noite" | "compacto" | "cartoes";

/** Como o cardápio se organiza em cada layout (além das cores). */
export interface EstiloCardapio {
  cartao: "grade" | "lista" | "vitrine" | "compacto" | "cartoes";
  chips: "pilula" | "sublinhado" | "contorno";
}

export interface Tema {
  id: TemaId;
  nome: string;
  descricao: string;
  estilo: EstiloCardapio;
  /** Fontes carregadas em app/layout.tsx (variáveis --f-*). */
  fontes: { corpo: string; titulo: string };
  cores: {
    fundo: string;
    superficie: string;
    texto: string;
    textoSuave: string;
    destaque: string;
    sobreDestaque: string;
    escuro: string;
    sobreEscuro: string;
    placeholder: string;
    linha: string;
  };
  raio: { card: string; controle: string };
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`);

export function temaParaCssVars(tema: Pick<Tema, "fontes" | "cores" | "raio">): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [nome, valor] of Object.entries(tema.cores)) vars[`--cor-${kebab(nome)}`] = valor;
  vars["--fonte-corpo"] = tema.fontes.corpo;
  vars["--fonte-titulo"] = tema.fontes.titulo;
  vars["--raio-card"] = tema.raio.card;
  vars["--raio-controle"] = tema.raio.controle;
  const marca = paletaDaMarca({ destaque: tema.cores.destaque, fundo: tema.cores.fundo, texto: tema.cores.texto });
  vars["--marca-texto"] = marca.texto;
  vars["--marca-suave"] = marca.suave;
  vars["--marca-linha"] = marca.linha;
  return vars;
}

const corValida = (cor: string) => /^#[0-9a-f]{6}$/i.test(cor);

/** Aplica a cor da marca do restaurante sobre o tema, com texto legível por cima. */
export function comDestaque(tema: Tema, cor: string): Tema {
  if (!corValida(cor)) throw new Error("A cor deve estar no formato #RRGGBB.");
  // Escolhe o texto (escuro ou branco) com mais contraste sobre a cor.
  const sobreDestaque = contraste(cor, "#141414") > contraste(cor, "#FFFFFF") ? "#141414" : "#FFFFFF";
  return { ...tema, cores: { ...tema.cores, destaque: cor, sobreDestaque } };
}

/** Variáveis CSS do tema com a cor do restaurante (se houver uma válida). */
export function varsDaMarca(tema: Tema, cor: string | undefined): Record<string, string> {
  return temaParaCssVars(cor && corValida(cor) ? comDestaque(tema, cor) : tema);
}
