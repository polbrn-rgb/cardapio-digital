"use client";

import { formatarMoeda } from "@/domain/moeda";
import { useTextos } from "@/i18n";
import { IconeConta } from "../icones";

interface Props {
  quantidade: number;
  totalCentavos: number;
  onVerPedido: () => void;
  onVerConta: () => void;
}

export function BarraPedido({ quantidade, totalCentavos, onVerPedido, onVerConta }: Props) {
  const t = useTextos();
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 bg-fundo px-4 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_-10px_24px_var(--cor-fundo)]">
      <div className="mx-auto flex max-w-xl gap-2.5">
        <button type="button" onClick={onVerConta}
          className="flex h-14 items-center gap-2 rounded-[18px] bg-superficie px-[18px] text-sm font-bold">
          <IconeConta />
          {t.conta}
        </button>
        {quantidade > 0 && (
          <button type="button" onClick={onVerPedido}
            className="flex h-14 flex-1 items-center gap-2.5 rounded-[18px] bg-escuro px-[18px] text-[15px] font-bold text-sobre-escuro">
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
