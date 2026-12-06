"use client";

import { useId, useState } from "react";
import { enviarFoto } from "@/app/r/[slug]/admin/acoes";
import { comprimirFoto } from "@/lib/imagem-navegador";
import { IconePrato } from "../icones";

interface Props {
  slug: string;
  rotulo: string;
  url?: string;
  onMudar: (url: string | undefined) => void;
  onErro: (mensagem: string) => void;
  redondo?: boolean;
}

/** Escolher foto: comprime no celular, envia e devolve o endereço público. */
export function CampoFoto({ slug, rotulo, url, onMudar, onErro, redondo }: Props) {
  const id = useId();
  const [enviando, setEnviando] = useState(false);

  async function escolher(arquivo: File | undefined) {
    if (!arquivo) return;
    setEnviando(true);
    try {
      const formulario = new FormData();
      formulario.append("foto", await comprimirFoto(arquivo, redondo ? 400 : 1200));
      const r = await enviarFoto(slug, formulario);
      if (r.ok) onMudar(r.dados);
      else onErro(r.erro);
    } catch {
      onErro("Não foi possível ler a foto.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className={`flex size-20 shrink-0 items-center justify-center overflow-hidden bg-superficie text-placeholder ${redondo ? "rounded-full" : "rounded-card"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- prévia local; a foto já vem comprimida */}
        {url ? <img src={url} alt="" className="size-full object-cover" /> : <IconePrato width={28} height={28} />}
      </div>
      <div className="flex flex-col items-start gap-1">
        <label htmlFor={id} className="flex h-11 cursor-pointer items-center rounded-controle bg-escuro px-4 text-sm font-bold text-sobre-escuro">
          {enviando ? "Enviando…" : url ? `Trocar ${rotulo}` : `Escolher ${rotulo}`}
        </label>
        <input id={id} type="file" accept="image/*" className="sr-only" disabled={enviando}
          onChange={(e) => escolher(e.target.files?.[0])} />
        {url && !enviando && (
          <button type="button" onClick={() => onMudar(undefined)} className="h-9 text-sm font-semibold text-texto-suave">Remover</button>
        )}
      </div>
    </div>
  );
}
