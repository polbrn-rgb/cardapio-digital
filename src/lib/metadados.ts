import type { Metadata } from "next";

/** Título da aba e manifesto do app instalado para cada tela de um restaurante. */
export function metadadosDaTela(slug: string, tela: string, titulo: string): Metadata {
  return { title: titulo, description: "Cardápio, pedidos e conta pelo celular.", manifest: `/r/${slug}/manifesto?tela=${tela}` };
}
