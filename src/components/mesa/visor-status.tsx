"use client";

import { useEffect, useState } from "react";
import { tempoDecorrido } from "@/domain/painel";
import type { FotoStatus } from "@/domain/status";
import { useTextos } from "@/i18n";

const DURACAO_MS = 6000;

interface Props {
  fotos: FotoStatus[];
  restaurante: string;
  logoUrl?: string;
  onFechar: () => void;
  /** Chamado com o horário de cada foto que aparece na tela. */
  onVer: (criadoEm: string) => void;
}

/** Fotos do status em tela cheia, como stories: passam sozinhas; toque à direita avança, à esquerda volta. */
export function VisorStatus({ fotos, restaurante, logoUrl, onFechar, onVer }: Props) {
  const t = useTextos();
  const [atual, setAtual] = useState(0);
  const foto = fotos[atual];
  const avancar = () => (atual + 1 < fotos.length ? setAtual(atual + 1) : onFechar());
  const voltar = () => setAtual(Math.max(0, atual - 1));

  useEffect(() => { if (foto) onVer(foto.criadoEm); }, [foto, onVer]);
  useEffect(() => {
    const tempo = setTimeout(avancar, DURACAO_MS);
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
      if (e.key === "ArrowRight") avancar();
      if (e.key === "ArrowLeft") voltar();
    };
    document.addEventListener("keydown", aoTeclar);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(tempo);
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = "";
    };
  });

  if (!foto) return null;
  return (
    <section role="dialog" aria-modal="true" aria-label={t.statusDe(restaurante)}
      className="fixed inset-0 z-40 flex animate-[aparecer_200ms_ease-out] flex-col bg-black text-white">
      <div className="absolute inset-x-0 top-0 z-10 flex flex-col gap-3 bg-gradient-to-b from-black/60 to-transparent px-3 pt-[max(10px,env(safe-area-inset-top))] pb-6">
        <div className="flex gap-1" aria-hidden="true">
          {fotos.map((f, i) => (
            <span key={f.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
              {i < atual && <span className="block h-full bg-white" />}
              {i === atual && <span key={foto.id} className="block h-full origin-left animate-[encher_6s_linear_forwards] bg-white" />}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo pequena, já comprimida */}
          {logoUrl && <img src={logoUrl} alt="" className="size-8 rounded-full object-cover" />}
          <span className="min-w-0 flex-1 truncate text-sm font-bold">{restaurante} <span className="font-normal opacity-75">· {tempoDecorrido(foto.criadoEm, new Date())}</span></span>
          <button type="button" onClick={onFechar} aria-label={t.fechar}
            className="flex size-11 items-center justify-center rounded-full text-3xl leading-none">×</button>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- foto do status, já comprimida no upload */}
      <img data-foto src={foto.fotoUrl} alt={foto.legenda ?? ""} className="min-h-0 flex-1 object-contain" />
      <div className="absolute inset-0 flex">
        <button type="button" onClick={voltar} aria-label={t.fotoAnterior} className="w-1/3 touch-manipulation" />
        <button type="button" onClick={avancar} aria-label={t.proximaFoto} className="flex-1 touch-manipulation" />
      </div>
      {foto.legenda && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-5 pt-12 pb-[max(24px,env(safe-area-inset-bottom))] text-center text-lg font-semibold">
          {foto.legenda}
        </p>
      )}
    </section>
  );
}
