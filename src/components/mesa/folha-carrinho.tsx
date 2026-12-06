"use client";

import { totalCarrinho } from "@/domain/carrinho";
import { chaveItem } from "@/domain/item";
import { formatarMoeda } from "@/domain/moeda";
import { useTextos } from "@/i18n";
import type { ItemCarrinho } from "@/domain/tipos";
import { Contador } from "../ui/contador";
import { LinhaItem } from "./linha-item";

interface Props {
  itens: ItemCarrinho[];
  enviando: boolean;
  onAlterarQtd: (chave: string, qtd: number) => void;
  onEnviar: () => void;
}

export function FolhaCarrinho({ itens, enviando, onAlterarQtd, onEnviar }: Props) {
  const t = useTextos();
  if (itens.length === 0) return <p className="py-10 text-center text-texto-suave">{t.carrinhoVazio}</p>;
  return (
    <div className="flex flex-col gap-4">
      <ul className="divide-y divide-superficie">
        {itens.map((item) => (
          <LinhaItem key={chaveItem(item)} item={item} acao={
            <Contador valor={item.qtd} onMudar={(q) => onAlterarQtd(chaveItem(item), q)}
              rotuloMenos={t.diminuir(item.nome)} rotuloMais={t.aumentar(item.nome)} />
          } />
        ))}
      </ul>
      <button type="button" onClick={onEnviar} disabled={enviando}
        className="flex h-14 items-center justify-between rounded-[18px] bg-escuro px-5 font-bold text-sobre-escuro disabled:opacity-60">
        <span>{enviando ? t.enviando : t.enviarPedido}</span>
        <span>{formatarMoeda(totalCarrinho(itens))}</span>
      </button>
    </div>
  );
}
