"use client";

import type { ReactNode } from "react";
import { useTextos } from "@/i18n";

interface Props {
  restaurante: string;
  logoUrl?: string;
  mesa: number;
  cliente: string;
  extra?: ReactNode;
  /** Com status no ar, a logo vira botão (como stories). */
  onAbrirStatus?: () => void;
  /** Há foto do status que este cliente ainda não viu: anel mais forte. */
  novidade?: boolean;
}

function iniciais(nome: string): string {
  return nome.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

export function CabecalhoMesa({ restaurante, logoUrl, mesa, cliente, extra, onAbrirStatus, novidade }: Props) {
  const t = useTextos();
  const girando = Boolean(onAbrirStatus && novidade);
  // com novidade, o anel é o arco girando (abaixo); a bola só ganha uma borda do fundo para separar
  const anel = girando ? "ring-2 ring-fundo" : onAbrirStatus ? "ring-2 ring-linha ring-offset-2 ring-offset-fundo" : "ring-2 ring-destaque ring-offset-2 ring-offset-fundo";
  const logo = (
    <div aria-hidden="true" className={`relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-destaque ${anel} font-extrabold text-sobre-destaque`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- logo pequena, já comprimida no upload */}
      {logoUrl ? <img src={logoUrl} alt="" className="size-full object-cover" /> : iniciais(restaurante)}
    </div>
  );
  return (
    <header className="flex items-center gap-3">
      {onAbrirStatus ? (
        <button type="button" onClick={onAbrirStatus} aria-label={t.verStatus(restaurante)}
          className="relative shrink-0 rounded-full p-[5px] transition-transform active:scale-95">
          {girando && (
            <span data-anel-status aria-hidden="true"
              className="absolute inset-0 animate-[girar_2.5s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_0%,var(--cor-destaque)_55%,var(--cor-destaque)_100%)]" />
          )}
          {logo}
        </button>
      ) : logo}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-bold">{restaurante}</span>
        <span className="truncate text-[13px] text-texto-suave">{t.saudacao(mesa, cliente)}</span>
      </div>
      {extra}
    </header>
  );
}
