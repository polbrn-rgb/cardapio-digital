"use client";

import type { ReactNode } from "react";
import { useTextos } from "@/i18n";

interface Props {
  restaurante: string;
  logoUrl?: string;
  mesa: number;
  cliente: string;
  extra?: ReactNode;
}

function iniciais(nome: string): string {
  return nome.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

export function CabecalhoMesa({ restaurante, logoUrl, mesa, cliente, extra }: Props) {
  const t = useTextos();
  return (
    <header className="flex items-center gap-3">
      <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-destaque ring-2 ring-destaque ring-offset-2 ring-offset-fundo font-extrabold text-sobre-destaque">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo pequena, já comprimida no upload */}
        {logoUrl ? <img src={logoUrl} alt="" className="size-full object-cover" /> : iniciais(restaurante)}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-bold">{restaurante}</span>
        <span className="truncate text-[13px] text-texto-suave">{t.saudacao(mesa, cliente)}</span>
      </div>
      {extra}
    </header>
  );
}
