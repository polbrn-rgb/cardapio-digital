"use client";

import type { Idioma } from "@/domain/idioma";
import { NOMES_IDIOMA, useTextos } from "@/i18n";
import { useHidratado } from "../ui/use-hidratado";

interface Props {
  oferecidos: Idioma[];
  atual: Idioma;
  onTrocar: (i: Idioma) => void;
}

/** Troca de idioma (só aparece se o restaurante oferece mais de um). Usa o seletor nativo do celular. */
export function SeletorIdioma({ oferecidos, atual, onTrocar }: Props) {
  const t = useTextos();
  const pronto = useHidratado(); // antes de a página ficar pronta, a troca seria ignorada
  if (oferecidos.length < 2) return null;
  return (
    <label className="relative flex h-11 shrink-0 items-center rounded-controle bg-superficie px-3 text-sm font-bold uppercase">
      <span className="sr-only">{t.idioma}</span>
      <select value={atual} disabled={!pronto} onChange={(e) => onTrocar(e.target.value as Idioma)} className="absolute inset-0 cursor-pointer opacity-0">
        {oferecidos.map((i) => <option key={i} value={i}>{NOMES_IDIOMA[i]}</option>)}
      </select>
      <span aria-hidden="true">{atual}</span>
    </label>
  );
}
