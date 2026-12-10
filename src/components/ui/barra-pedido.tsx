"use client";

import { formatarMoeda } from "@/domain/moeda";
import { useTextos } from "@/i18n";
import { IconeConta, IconeSino } from "../icones";

interface Props {
  quantidade: number;
  totalCentavos: number;
  onVerPedido: () => void;
  onVerConta: () => void;
  onChamarGarcom: () => void;
}

export function BarraPedido({ quantidade, totalCentavos, onVerPedido, onVerConta, onChamarGarcom }: Props) {
  const t = useTextos();
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 bg-destaque pt-3 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(0_0_0/0.14)]">
      <div className="mx-auto flex max-w-xl flex-col gap-2.5 px-5 lg:max-w-6xl lg:px-10 lg:flex-row lg:items-center lg:gap-4">
        <div className="flex gap-2.5 lg:w-96">
          <button type="button" aria-label={t.chamarGarcom} onClick={onChamarGarcom}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[18px] border-2 border-sobre-destaque/40 px-[18px] text-sm font-bold text-sobre-destaque">
            <IconeSino />
            {t.garcomCurto}
          </button>
          <button type="button" onClick={onVerConta}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[18px] border-2 border-sobre-destaque/40 px-[18px] text-sm font-bold text-sobre-destaque">
            <IconeConta />
            {t.conta}
          </button>
        </div>
        {quantidade > 0 && (
          <button type="button" onClick={onVerPedido}
            className="flex h-14 items-center gap-2.5 rounded-[18px] lg:flex-1 bg-sobre-destaque px-[18px] text-[15px] font-bold text-destaque">
            <span className="flex h-[26px] min-w-[26px] items-center justify-center rounded-[9px] bg-destaque text-[13px] text-sobre-destaque">
              {quantidade}
            </span>
            <span className="flex-1 text-left">{t.verPedido}</span>
            <span>{formatarMoeda(totalCentavos)}</span>
          </button>
        )}
      </div>
    </div>
  );
}
