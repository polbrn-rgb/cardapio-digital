/** Opções de aparência dos QR Codes das mesas. */
export type TamanhoQr = "mesa" | "a6";

export interface OpcoesQr {
  /** "mesa": grade de QR pequenos (A4). "a6": uma folha de 10x15 cm por mesa. */
  tamanho: TamanhoQr;
  corModulos: string;
  corFundo: string;
  /** Logo do restaurante no centro do QR. */
  logo: boolean;
  legenda: string;
}

export const OPCOES_QR_PADRAO: OpcoesQr = {
  tamanho: "mesa", corModulos: "#141414", corFundo: "#ffffff", logo: false, legenda: "Aponte a câmera para pedir",
};

/** Folha A6 (10x15 cm) a 300 dpi, em pixels. */
export const PNG_A6 = { largura: 1181, altura: 1772 };

const LEGENDA_MAX = 60;
const hex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

function luminancia(cor: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(cor.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Câmeras leem QR com módulos escuros sobre fundo claro e contraste de pelo menos 4:1. */
export function contrasteSuficiente(modulos: string, fundo: string): boolean {
  const [m, f] = [luminancia(modulos), luminancia(fundo)];
  return m < f && (f + 0.05) / (m + 0.05) >= 4;
}

/** Com logo cobrindo o centro, a correção de erro precisa ser alta para o QR continuar legível. */
export const nivelCorrecao = (logo: boolean): "H" | "M" => (logo ? "H" : "M");

/** Aceita qualquer coisa vinda do armazenamento ou do formulário e devolve opções seguras. */
export function normalizarOpcoesQr(bruto: unknown): OpcoesQr {
  const o = (typeof bruto === "object" && bruto !== null ? bruto : {}) as Record<string, unknown>;
  const p = OPCOES_QR_PADRAO;
  const cores = hex(o.corModulos) && hex(o.corFundo) && contrasteSuficiente(o.corModulos, o.corFundo)
    ? { corModulos: o.corModulos, corFundo: o.corFundo }
    : { corModulos: p.corModulos, corFundo: p.corFundo };
  return {
    tamanho: o.tamanho === "a6" ? "a6" : p.tamanho,
    ...cores,
    logo: o.logo === true,
    legenda: typeof o.legenda === "string" ? o.legenda.trim().slice(0, LEGENDA_MAX) : p.legenda,
  };
}
