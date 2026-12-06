import Image from "next/image";
import { formatarMoeda } from "@/domain/moeda";
import { IconeMais, IconePrato } from "../icones";

interface Props {
  nome: string;
  precoCentavos: number;
  fotoUrl?: string;
  onAdicionar: () => void;
  onAbrir: () => void;
}

export function CardProduto({ nome, precoCentavos, fotoUrl, onAdicionar, onAbrir }: Props) {
  return (
    <article className="flex flex-col gap-2">
      <button type="button" aria-label={`Ver ${nome}`} onClick={onAbrir} className="relative flex aspect-square items-center justify-center overflow-hidden rounded-card bg-superficie text-placeholder transition-transform active:scale-[0.98]">
        {fotoUrl ? (
          <Image src={fotoUrl} alt={nome} fill sizes="50vw" className="object-cover" />
        ) : (
          <IconePrato width={34} height={34} />
        )}
      </button>
      <h3 className="text-[15px] font-bold leading-tight">{nome}</h3>
      <div className="flex items-center justify-between">
        <span className="text-[15px] font-bold">{formatarMoeda(precoCentavos)}</span>
        <button type="button" aria-label={`Adicionar ${nome}`} onClick={onAdicionar}
          className="flex size-11 items-center justify-center rounded-controle bg-destaque text-sobre-destaque transition-transform active:scale-90">
          <IconeMais width={18} height={18} />
        </button>
      </div>
    </article>
  );
}
