import { create } from "qrcode";
import { nivelCorrecao } from "@/domain/qr";

export interface MatrizQr {
  tamanho: number;
  escuro: (linha: number, coluna: number) => boolean;
}

/** Módulos (quadradinhos) do QR Code de um texto, para desenhar em SVG ou canvas. */
export function matrizQr(texto: string, comLogo: boolean): MatrizQr {
  const { modules } = create(texto, { errorCorrectionLevel: nivelCorrecao(comLogo) });
  return { tamanho: modules.size, escuro: (l, c) => modules.get(l, c) === 1 };
}

/** Caminho SVG (um quadrado 1x1 por módulo escuro) em coordenadas de módulo. */
export function caminhoSvg(m: MatrizQr): string {
  let d = "";
  for (let l = 0; l < m.tamanho; l++) for (let c = 0; c < m.tamanho; c++) if (m.escuro(l, c)) d += `M${c} ${l}h1v1h-1z`;
  return d;
}
