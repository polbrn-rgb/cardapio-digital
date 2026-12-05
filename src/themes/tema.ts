export interface Tema {
  id: "fresco" | "bistro" | "noite";
  nome: string;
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
  };
  raio: { card: string; controle: string };
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`);

export function temaParaCssVars(tema: Tema): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [nome, valor] of Object.entries(tema.cores)) vars[`--cor-${kebab(nome)}`] = valor;
  vars["--raio-card"] = tema.raio.card;
  vars["--raio-controle"] = tema.raio.controle;
  return vars;
}

/** Aplica a cor da marca do restaurante sobre o tema. */
export function comDestaque(tema: Tema, cor: string): Tema {
  if (!/^#[0-9a-f]{6}$/i.test(cor)) throw new Error("A cor deve estar no formato #RRGGBB.");
  return { ...tema, cores: { ...tema.cores, destaque: cor } };
}
