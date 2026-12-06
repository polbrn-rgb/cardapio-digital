"use client";

import { useTextos } from "@/i18n";
import { IconeBusca } from "../icones";

interface Props {
  valor: string;
  onMudar: (valor: string) => void;
  placeholder?: string;
}

export function CampoBusca({ valor, onMudar, placeholder }: Props) {
  const t = useTextos();
  return (
    <label className="flex h-[50px] items-center gap-2.5 rounded-2xl bg-superficie px-4 text-texto-suave">
      <IconeBusca width={18} height={18} />
      <span className="sr-only">{t.buscar}</span>
      <input type="search" value={valor} placeholder={placeholder ?? t.buscar} onChange={(e) => onMudar(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-texto outline-none placeholder:text-texto-suave" />
    </label>
  );
}
