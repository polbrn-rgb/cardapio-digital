"use client";

import type { ReactNode } from "react";
import { useTextos } from "@/i18n";
import { IconeSino } from "../icones";

interface Props {
  restaurante: string;
  logoUrl?: string;
  mesa: number;
  cliente: string;
  onChamarGarcom: () => void;
  extra?: ReactNode;
}

function iniciais(nome: string): string {
  return nome.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

export function CabecalhoMesa({ restaurante, logoUrl, mesa, cliente, onChamarGarcom, extra }: Props) {
  const t = useTextos();
  return (
    <header className="flex items-center gap-3">
      <div aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-controle bg-destaque font-extrabold text-sobre-destaque">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo pequena, já comprimida no upload */}
        {logoUrl ? <img src={logoUrl} alt="" className="size-full object-cover" /> : iniciais(restaurante)}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-bold">{restaurante}</span>
        <span className="truncate text-[13px] text-texto-suave">{t.saudacao(mesa, cliente)}</span>
      </div>
      {extra}
      <button type="button" aria-label={t.chamarGarcom} onClick={onChamarGarcom}
        className="flex h-11 shrink-0 items-center gap-1.5 rounded-controle bg-superficie px-3 text-sm font-semibold">
        <IconeSino />
        <span>{t.garcomCurto}</span>
      </button>
    </header>
  );
}
