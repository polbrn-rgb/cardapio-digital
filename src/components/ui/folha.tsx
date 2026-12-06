"use client";

import { useEffect, type ReactNode } from "react";
import { useTextos } from "@/i18n";

interface Props {
  aberta: boolean;
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
  rodape?: ReactNode;
}

/** Gaveta que sobe da parte de baixo da tela (bottom sheet). */
export function Folha({ aberta, titulo, onFechar, children, rodape }: Props) {
  const t = useTextos();
  useEffect(() => {
    if (!aberta) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    document.addEventListener("keydown", aoTeclar);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = "";
    };
  }, [aberta, onFechar]);

  if (!aberta) return null;
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-[aparecer_200ms_ease-out] bg-black/40" onClick={onFechar} />
      <section role="dialog" aria-modal="true" aria-label={titulo}
        className="relative flex max-h-[90dvh] w-full max-w-xl animate-[subir_260ms_cubic-bezier(0.2,0.9,0.3,1)] flex-col rounded-t-[28px] bg-fundo sm:rounded-[28px] sm:shadow-2xl">
        <header className="flex items-center justify-between px-5 pt-3 pb-2">
          <h2 className="text-lg font-extrabold tracking-tight">{titulo}</h2>
          <button type="button" onClick={onFechar} aria-label={t.fechar}
            className="flex size-11 items-center justify-center rounded-full bg-superficie text-xl leading-none">×</button>
        </header>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[max(16px,env(safe-area-inset-bottom))]">{children}</div>
        {rodape && <div className="border-t border-superficie px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">{rodape}</div>}
      </section>
    </div>
  );
}
