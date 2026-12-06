export type TemaId = "fresco" | "bistro" | "noite";

/** Como o cardápio se organiza em cada layout (além das cores). */
export interface EstiloCardapio {
  cartao: "grade" | "lista" | "vitrine";
  chips: "pilula" | "sublinhado" | "contorno";
  /** Manchete do topo; {nome} vira o nome do cliente. A 2ª linha sai na cor de destaque. */
  manchete: [string, string];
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

export function temaParaCssVars(tema: Tema): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [nome, valor] of Object.entries(tema.cores)) vars[`--cor-${kebab(nome)}`] = valor;
  vars["--fonte-corpo"] = tema.fontes.corpo;
  vars["--fonte-titulo"] = tema.fontes.titulo;
  vars["--raio-card"] = tema.raio.card;
  vars["--raio-controle"] = tema.raio.controle;
  return vars;
}

const corValida = (cor: string) => /^#[0-9a-f]{6}$/i.test(cor);

/** Luminância relativa (WCAG) de uma cor #RRGGBB, de 0 (preto) a 1 (branco). */
function luminancia(cor: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(cor.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Aplica a cor da marca do restaurante sobre o tema, com texto legível por cima. */
export function comDestaque(tema: Tema, cor: string): Tema {
  if (!corValida(cor)) throw new Error("A cor deve estar no formato #RRGGBB.");
  const sobreDestaque = luminancia(cor) > 0.179 ? "#141414" : "#FFFFFF";
  return { ...tema, cores: { ...tema.cores, destaque: cor, sobreDestaque } };
}

/** Variáveis CSS do tema com a cor do restaurante (se houver uma válida). */
export function varsDaMarca(tema: Tema, cor: string | undefined): Record<string, string> {
  return temaParaCssVars(cor && corValida(cor) ? comDestaque(tema, cor) : tema);
}
