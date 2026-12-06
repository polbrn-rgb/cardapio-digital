import type { Metadata } from "next";

/** Título da aba. As telas da equipe usam o app "Zero Espera" (manifesto raiz); a mesa tem o app do cliente. */
export function metadadosDaTela(slug: string, tela: string, titulo: string): Metadata {
  const mesa = tela.startsWith("mesa-");
  return {
    title: mesa ? titulo : `${titulo} · Zero Espera`,
    description: mesa ? "Cardápio, pedidos e conta pelo celular." : "Pedidos pelo celular: cozinha, garçom e administração.",
    ...(mesa && { manifest: `/r/${slug}/manifesto?tela=${tela}` }),
  };
}
