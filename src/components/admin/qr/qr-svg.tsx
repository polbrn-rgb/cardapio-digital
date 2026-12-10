import { matrizQr, caminhoSvg } from "@/lib/qr/matriz";
import type { OpcoesQr } from "@/domain/qr";

/** Folga branca em volta do QR, em módulos (a câmera precisa dela para achar os cantos). */
export const MARGEM_QR = 3;
/** Largura da logo central em relação ao QR; com correção alta (H) o código continua legível. */
export const LOGO_QR = 0.22;

interface Props {
  url: string;
  opcoes: OpcoesQr;
  logoUrl?: string;
  rotulo: string;
}

/** QR Code em SVG, com as cores escolhidas e a logo no centro (se ligada). */
export function QrSvg({ url, opcoes, logoUrl, rotulo }: Props) {
  const comLogo = opcoes.logo && !!logoUrl;
  const m = matrizQr(url, comLogo);
  const total = m.tamanho + MARGEM_QR * 2;
  const lado = total * LOGO_QR;
  const pos = (total - lado) / 2;
  return (
    <svg viewBox={`0 0 ${total} ${total}`} role="img" aria-label={rotulo} shapeRendering="crispEdges" className="block size-full">
      <rect width={total} height={total} fill={opcoes.corFundo} />
      <path transform={`translate(${MARGEM_QR} ${MARGEM_QR})`} d={caminhoSvg(m)} fill={opcoes.corModulos} />
      {comLogo && (
        <>
          <rect x={pos - 0.4} y={pos - 0.4} width={lado + 0.8} height={lado + 0.8} rx={1} fill={opcoes.corFundo} />
          <image href={logoUrl} x={pos} y={pos} width={lado} height={lado} preserveAspectRatio="xMidYMid slice" />
        </>
      )}
    </svg>
  );
}
