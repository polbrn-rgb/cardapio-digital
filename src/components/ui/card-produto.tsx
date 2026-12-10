"use client";

import Image from "next/image";
import { useTextos } from "@/i18n";
import { formatarMoeda } from "@/domain/moeda";
import type { EstiloCardapio } from "@/themes/tema";
import { IconeMais, IconePrato } from "../icones";

interface Props {
  nome: string;
  descricao?: string;
  precoCentavos: number;
  fotoUrl?: string;
  variante?: EstiloCardapio["cartao"];
  onAdicionar: () => void;
  onAbrir: () => void;
}

function Foto({ nome, fotoUrl, sizes, onAbrir, className }: Pick<Props, "nome" | "fotoUrl" | "onAbrir"> & { sizes: string; className: string }) {
  const t = useTextos();
  return (
    <button type="button" aria-label={t.ver(nome)} onClick={onAbrir}
      className={`relative flex items-center justify-center overflow-hidden bg-superficie text-placeholder transition-transform active:scale-[0.98] ${className}`}>
      {fotoUrl ? <Image src={fotoUrl} alt={nome} fill sizes={sizes} className="object-cover" /> : <IconePrato width={34} height={34} />}
    </button>
  );
}

function BotaoMais({ nome, onAdicionar, className }: Pick<Props, "nome" | "onAdicionar"> & { className: string }) {
  const t = useTextos();
  return (
    <button type="button" aria-label={t.adicionarItem(nome)} onClick={onAdicionar}
      className={`flex size-11 shrink-0 items-center justify-center transition-transform active:scale-90 ${className}`}>
      <IconeMais width={18} height={18} />
    </button>
  );
}

/** Bistrô: texto à esquerda, foto pequena à direita. */
function CardLista(p: Props) {
  return (
    <article className="flex gap-4 border-b border-linha py-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="font-semibold">{p.nome}</h3>
        {p.descricao && <p className="line-clamp-2 text-[13px] leading-snug text-texto-suave">{p.descricao}</p>}
        <span className="text-[15px] font-semibold">{formatarMoeda(p.precoCentavos)}</span>
      </div>
      <div className="relative size-24 shrink-0">
        <Foto {...p} sizes="96px" className="size-24 rounded-card" />
        <BotaoMais {...p} className="absolute -right-1.5 -bottom-1.5 rounded-full border-[3px] border-fundo bg-destaque text-sobre-destaque" />
      </div>
    </article>
  );
}

/** Noite: foto grande, título em serifa, preço na cor de destaque. */
function CardVitrine(p: Props) {
  return (
    <article className="flex flex-col gap-3.5">
      <Foto {...p} sizes="(min-width: 1024px) 33vw, 100vw" className="h-52 w-full rounded-card" />
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="font-titulo text-2xl leading-tight font-semibold">{p.nome}</h3>
          {p.descricao && <p className="text-[13px] leading-normal text-texto-suave">{p.descricao}</p>}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-[15px] font-semibold text-destaque">{formatarMoeda(p.precoCentavos)}</span>
          <BotaoMais {...p} className="rounded-full border border-linha" />
        </div>
      </div>
    </article>
  );
}

/** Fresco: grade de duas colunas com foto quadrada. */
function CardGrade(p: Props) {
  return (
    <article className="flex flex-col gap-2">
      <Foto {...p} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-square rounded-card" />
      <h3 className="text-[15px] leading-tight font-bold">{p.nome}</h3>
      <div className="flex items-center justify-between">
        <span className="text-[15px] font-bold">{formatarMoeda(p.precoCentavos)}</span>
        <BotaoMais {...p} className="rounded-controle bg-destaque text-sobre-destaque" />
      </div>
    </article>
  );
}

export function CardProduto(props: Props) {
  if (props.variante === "lista") return <CardLista {...props} />;
  if (props.variante === "vitrine") return <CardVitrine {...props} />;
  return <CardGrade {...props} />;
}

/** Como os cartões se arrumam na tela em cada layout. */
export const containerCartoes: Record<EstiloCardapio["cartao"], string> = {
  grade: "grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-5",
  lista: "flex flex-col lg:grid lg:grid-cols-2 lg:gap-x-12",
  vitrine: "flex flex-col gap-8 lg:grid lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10",
};
