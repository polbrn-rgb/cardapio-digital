import { CARTAO_MM, coresDoCartao, LOGO_NO_QR, QR_MM } from "@/domain/qr";

interface Props {
  restaurante: string;
  numero: number;
  /** SVG do QR Code (gerado no servidor). */
  svg: string;
  /** Com logo, ela vai no centro do QR (o QR já foi gerado com correção de erro alta). */
  logoUrl?: string;
  corDestaque?: string;
}

/** Cartão de mesa no formato A6 (105 × 148 mm): nome, número da mesa e o QR Code com a logo no centro. */
export function CartaoQr({ restaurante, numero, svg, logoUrl, corDestaque }: Props) {
  const { destaque, sobreDestaque } = coresDoCartao(corDestaque);
  return (
    <li aria-label={`QR da mesa ${numero}`}
      style={{ width: `${CARTAO_MM.largura}mm`, height: `${CARTAO_MM.altura}mm`, borderTopColor: destaque }}
      className="relative flex shrink-0 break-inside-avoid flex-col items-center justify-between overflow-hidden rounded-[4mm] border-t-[3mm] bg-white px-[8mm] pt-[7mm] pb-[8mm] text-center text-black shadow-[0_2px_12px_rgba(0,0,0,0.12)] print:break-after-page print:rounded-none print:shadow-none">
      <span className="line-clamp-2 text-[6mm] leading-tight font-extrabold tracking-tight">{restaurante}</span>
      <span style={{ background: destaque, color: sobreDestaque }} className="rounded-full px-[8mm] py-[1.5mm] text-[9mm] leading-tight font-extrabold">
        Mesa {numero}
      </span>
      <div className="relative" style={{ width: `${QR_MM}mm`, height: `${QR_MM}mm` }}>
        <div className="size-full" dangerouslySetInnerHTML={{ __html: svg }} />
        {logoUrl && (
          <span style={{ width: `${LOGO_NO_QR * 100}%`, height: `${LOGO_NO_QR * 100}%` }}
            className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[18%] bg-white p-[2%]">
            {/* eslint-disable-next-line @next/next/no-img-element -- logo já comprimida; precisa estar carregada na hora de imprimir */}
            <img src={logoUrl} alt="" className="size-full rounded-[14%] object-contain" />
          </span>
        )}
      </div>
      <span className="text-[3.6mm] leading-snug font-semibold">Aponte a câmera do celular<br />para ver o cardápio e pedir</span>
    </li>
  );
}
