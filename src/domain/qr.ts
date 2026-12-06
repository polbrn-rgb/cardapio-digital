import { TEMAS } from "@/themes";
import { comDestaque } from "@/themes/tema";

/** Cartão A6 em retrato: 105 × 148 mm (o "10 × 15" das gráficas rápidas cabe nele). */
export const CARTAO_MM = { largura: 105, altura: 148 } as const;
/** Lado do QR no cartão, em mm: grande o bastante para ler de longe, sobrando espaço para a marca. */
export const QR_MM = 66;
/** Lado da logo (com a borda branca) em relação ao lado do QR. Cobre ~6% da área; o nível H aguenta até ~30%. */
export const LOGO_NO_QR = 0.24;

/** Com logo no meio, o QR usa o nível de correção mais alto (H); sem logo, o médio (M) deixa o desenho mais limpo. */
export function opcoesQr(comLogo: boolean) {
  return { type: "svg", margin: 1, errorCorrectionLevel: comLogo ? "H" : "M" } as const;
}

/** Cores do cartão: a cor da marca (se houver) com texto legível por cima; senão, grafite. */
export function coresDoCartao(corDestaque?: string): { destaque: string; sobreDestaque: string } {
  try {
    const { destaque, sobreDestaque } = comDestaque(TEMAS.fresco, corDestaque ?? "").cores;
    return { destaque, sobreDestaque };
  } catch {
    return { destaque: "#1A1A1A", sobreDestaque: "#FFFFFF" };
  }
}
