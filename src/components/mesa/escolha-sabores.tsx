"use client";

import { formatarMoeda } from "@/domain/moeda";
import { useTextos } from "@/i18n";
import type { Adicional } from "@/domain/tipos";

interface Props {
  sabores: Adicional[];
  maximo: number;
  escolhidos: string[];
  onMudar: (ids: string[]) => void;
  /** Título e nome do grupo de rádios (no combo, um por produto). */
  titulo?: string;
  nome?: string;
}

/** Sabores do produto: 1 sabor vira rádio; mais de 1 vira caixas, travadas ao chegar no máximo. Esgotado aparece, mas não escolhe. */
export function EscolhaSabores({ sabores, maximo, escolhidos, onMudar, titulo, nome = "sabor" }: Props) {
  const t = useTextos();
  const varios = maximo > 1;
  const alternar = (id: string) => onMudar(!varios ? [id] : escolhidos.includes(id) ? escolhidos.filter((x) => x !== id) : [...escolhidos, id]);
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 flex w-full justify-between font-bold">{titulo ?? t.sabor}
        <span className="text-sm font-semibold text-texto-suave">{varios ? t.escolhaAte(maximo) : t.escolhaUm}</span>
      </legend>
      {sabores.map((s) => {
        const marcado = escolhidos.includes(s.id);
        const travado = s.esgotado || (varios && !marcado && escolhidos.length >= maximo);
        return (
          <label key={s.id} className={`flex min-h-12 items-center gap-3 rounded-controle bg-superficie px-4 ${travado ? "opacity-50" : ""}`}>
            <input type={varios ? "checkbox" : "radio"} name={nome} checked={marcado} disabled={travado} onChange={() => alternar(s.id)}
              className="size-5 accent-destaque" />
            <span className={`flex-1 ${s.esgotado ? "line-through" : ""}`}>{s.nome}</span>
            {s.esgotado ? <span className="text-sm font-semibold text-texto-suave">{t.esgotado}</span>
              : s.precoCentavos > 0 && <span className="text-sm text-texto-suave">+ {formatarMoeda(s.precoCentavos)}</span>}
          </label>
        );
      })}
    </fieldset>
  );
}
