"use client";

import Image from "next/image";
import { useTextos } from "@/i18n";
import type { EstiloCardapio } from "@/themes/tema";
import { IconeMais, IconePrato } from "../icones";

export interface PropsCard {
  nome: string;
  descricao?: string;
  precoCentavos: number;
  fotoUrl?: string;
  variante?: EstiloCardapio["cartao"];
  onAdicionar: () => void;
  onAbrir: () => void;
}

export function Foto({ nome, fotoUrl, sizes, onAbrir, className }: Pick<PropsCard, "nome" | "fotoUrl" | "onAbrir"> & { sizes: string; className: string }) {
  const t = useTextos();
  return (
    <button type="button" aria-label={t.ver(nome)} onClick={onAbrir}
      className={`relative flex items-center justify-center overflow-hidden bg-superficie text-placeholder transition-transform active:scale-[0.98] ${className}`}>
      {fotoUrl ? <Image src={fotoUrl} alt={nome} fill sizes={sizes} className="object-cover" /> : <IconePrato width={34} height={34} />}
    </button>
  );
}

export function BotaoMais({ nome, onAdicionar, className }: Pick<PropsCard, "nome" | "onAdicionar"> & { className: string }) {
  const t = useTextos();
  return (
    <button type="button" aria-label={t.adicionarItem(nome)} onClick={onAdicionar}
      className={`flex size-11 shrink-0 items-center justify-center transition-transform active:scale-90 ${className}`}>
      <IconeMais width={18} height={18} />
    </button>
  );
}

