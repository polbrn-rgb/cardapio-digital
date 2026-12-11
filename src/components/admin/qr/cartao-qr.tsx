import type { OpcoesQr } from "@/domain/qr";
import { QrSvg } from "./qr-svg";

export interface DadosCartao {
  numero: number;
  url: string;
  nome: string;
  logoUrl?: string;
}

interface Props extends DadosCartao {
  opcoes: OpcoesQr;
  onBaixar: () => void;
}

const botao = "h-11 rounded-controle bg-superficie px-4 text-sm font-semibold print:hidden";

/**
 * Folha A6 (10x15 cm): tudo em `cqw` (1% da largura), então a prévia e a impressão têm a mesma proporção.
 * Na impressão o cartão (84x126 mm) fica centralizado dentro da margem de 8 mm da página.
 */
function FolhaA6({ numero, url, nome, logoUrl, opcoes }: Omit<Props, "onBaixar">) {
  return (
    <div className="mx-auto aspect-[2/3] w-full max-w-[100mm] [container-type:inline-size] print:mt-[4mm] print:h-[126mm] print:w-[84mm] print:break-after-page">
      {/* cqw só vale nos filhos do contêiner: borda, raio e fundo ficam aqui dentro */}
      <div className="flex size-full flex-col items-center justify-center gap-[3cqw] rounded-[6cqw] border-[0.8cqw] border-solid text-center [print-color-adjust:exact]"
        style={{ background: opcoes.corFundo, color: opcoes.corModulos, borderColor: opcoes.corModulos }}>
        <span className="max-w-[88cqw] truncate text-[5cqw] leading-[6cqw] font-semibold">{nome}</span>
        <span className="font-titulo text-[13cqw] leading-[14cqw] font-extrabold">Mesa {numero}</span>
        <div className="size-[72cqw]"><QrSvg url={url} opcoes={opcoes} logoUrl={logoUrl} rotulo={`Código QR da mesa ${numero}`} /></div>
        <span className="max-w-[88cqw] truncate text-[5cqw] leading-[6cqw]">{opcoes.legenda}</span>
      </div>
    </div>
  );
}

function CartaoMesa({ numero, url, nome, logoUrl, opcoes }: Omit<Props, "onBaixar">) {
  return (
    <div className="flex flex-col items-center gap-1 text-center" style={{ color: opcoes.corModulos }}>
      <span className="text-sm font-semibold">{nome}</span>
      <span className="text-2xl font-extrabold">Mesa {numero}</span>
      <div className="w-full max-w-40"><QrSvg url={url} opcoes={opcoes} logoUrl={logoUrl} rotulo={`Código QR da mesa ${numero}`} /></div>
      <span className="text-xs">{opcoes.legenda}</span>
    </div>
  );
}

export function CartaoQr({ onBaixar, ...p }: Props) {
  const a6 = p.opcoes.tamanho === "a6";
  return (
    <li aria-label={`QR da mesa ${p.numero}`}
      className={`flex flex-col gap-2 print:break-inside-avoid ${a6 ? "" : "rounded-card border border-superficie p-4 print:border-0"}`}>
      {a6 ? <FolhaA6 {...p} /> : <CartaoMesa {...p} />}
      <button type="button" onClick={onBaixar} className={botao}>Baixar PNG · mesa {p.numero}</button>
    </li>
  );
}
