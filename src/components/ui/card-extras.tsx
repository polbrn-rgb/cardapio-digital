"use client";

import { formatarMoeda } from "@/domain/moeda";
import { BotaoMais, Foto, type PropsCard } from "./card-pecas";

/** Compacto: miniatura, nome e preço na mesma linha; muitos itens por tela. */
export function CardCompacto(p: PropsCard) {
  return (
    <article className="flex items-center gap-3 border-b border-linha py-2.5">
      <Foto {...p} sizes="64px" className="size-16 shrink-0 rounded-card" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-[15px] font-semibold">{p.nome}</h3>
          <span className="shrink-0 text-sm font-bold text-marca-texto">{formatarMoeda(p.precoCentavos)}</span>
        </div>
        {p.descricao && <p className="line-clamp-1 text-xs text-texto-suave">{p.descricao}</p>}
      </div>
      <BotaoMais {...p} className="rounded-controle bg-marca-suave text-marca-texto" />
    </article>
  );
}

/** Cartões: cada prato num cartão; o primeiro da categoria ocupa a largura toda. */
export function CardCartao(p: PropsCard) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-card bg-superficie shadow-sm">
      <Foto {...p} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[4/3] w-full group-first:aspect-[16/9]" />
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="text-[15px] leading-tight font-bold">{p.nome}</h3>
        {p.descricao && <p className="line-clamp-2 text-xs leading-snug text-texto-suave">{p.descricao}</p>}
        <div className="mt-auto flex items-center justify-between pt-1.5">
          <span className="font-bold text-marca-texto">{formatarMoeda(p.precoCentavos)}</span>
          <BotaoMais {...p} className="rounded-full bg-destaque text-sobre-destaque" />
        </div>
      </div>
    </article>
  );
}
