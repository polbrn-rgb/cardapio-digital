const TELAS = { cozinha: "Cozinha", garcom: "Garçom", admin: "Admin" } as const;

const ICONES = [
  { src: "/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
] as const;

function destino(slug: string, tela: string) {
  if (tela in TELAS) return { nome: TELAS[tela as keyof typeof TELAS], inicio: `/r/${slug}/${tela}`, id: `/r/${slug}/${tela}` };
  const mesa = /^mesa-([1-9]\d{0,3})$/.exec(tela)?.[1];
  if (mesa) return { nome: "Cardápio", inicio: `/r/${slug}/mesa/${mesa}`, id: `/r/${slug}/mesa` };
  return null;
}

/** Manifesto do app instalado: cada tela (cozinha, garçom, admin, mesa) vira um app que abre direto nela. */
export function manifestoDaTela(slug: string, tela: string) {
  const d = destino(slug, tela);
  return {
    name: d ? `${d.nome} · Cardápio Digital` : "Cardápio Digital",
    short_name: d?.nome ?? "Cardápio",
    description: "Cardápio, pedidos e conta pelo celular.",
    id: d?.id ?? "/",
    start_url: d?.inicio ?? "/",
    scope: d ? `/r/${slug}/` : "/",
    display: "standalone" as const,
    orientation: "portrait" as const,
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    icons: [...ICONES],
  };
}
