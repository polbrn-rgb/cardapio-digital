"use client";

import { useState, type ReactNode } from "react";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { CabecalhoMesa } from "../ui/cabecalho-mesa";
import { useStatusVisto } from "./use-status-visto";
import { VisorStatus } from "./visor-status";

/** Cabeçalho do cardápio; com status no ar, a logo abre as fotos (como stories). */
export function CabecalhoComStatus({ cardapio, cliente, extra }: { cardapio: Cardapio; cliente: string; extra?: ReactNode }) {
  const { restaurante, mesa, status } = cardapio;
  const [aberto, setAberto] = useState(false);
  const { novidade, marcarVisto } = useStatusVisto(restaurante.slug, status);
  const temStatus = status.length > 0;
  return (
    <>
      <CabecalhoMesa restaurante={restaurante.nome} logoUrl={restaurante.logoUrl} mesa={mesa} cliente={cliente} extra={extra}
        novidade={novidade} onAbrirStatus={temStatus ? () => setAberto(true) : undefined} />
      {aberto && temStatus && (
        <VisorStatus fotos={status} restaurante={restaurante.nome} logoUrl={restaurante.logoUrl} onFechar={() => setAberto(false)} onVer={marcarVisto} />
      )}
    </>
  );
}
