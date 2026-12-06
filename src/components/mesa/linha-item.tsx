import type { ReactNode } from "react";
import { subtotalItem } from "@/domain/item";
import { formatarMoeda } from "@/domain/moeda";
import type { ItemCarrinho } from "@/domain/tipos";
import { rotuloAdicional } from "@/domain/combo";
import { useTextos } from "@/i18n";

/** Uma linha de item (carrinho ou conta): nome, adicionais, observação e subtotal. */
export function LinhaItem({ item, acao }: { item: ItemCarrinho; acao?: ReactNode }) {
  const t = useTextos();
  return (
    <li className="flex items-start gap-3 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold">{acao ? item.nome : `${item.qtd}× ${item.nome}`}</span>
        {item.adicionais.map((a) => (
          <span key={a.id} className="text-[13px] text-texto-suave">{rotuloAdicional(a, t.sabor)}</span>
        ))}
        {item.obs && <span className="text-[13px] text-texto-suave italic">{item.obs}</span>}
        <span className="text-sm font-bold">{formatarMoeda(subtotalItem(item))}</span>
      </div>
      {acao}
    </li>
  );
}
