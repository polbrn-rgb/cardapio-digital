const ICONES = [
  { src: "/zero-espera-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/zero-espera-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/zero-espera-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
] as const;

/** App da equipe: na abertura, a logo aparece no círculo marrom da marca sobre fundo branco. */
const ICONES_EQUIPE = [
  { src: "/zero-espera-circulo-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/zero-espera-circulo-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/zero-espera-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
] as const;

const BASE = { display: "standalone" as const, orientation: "portrait" as const, icons: [...ICONES] };

/** App da equipe (Zero Espera): abre no login e na escolha de área (admin, cozinha, garçom). */
export function manifestoDaEquipe() {
  return {
    ...BASE,
    name: "Zero Espera",
    short_name: "Zero Espera",
    description: "Pedidos pelo celular: cozinha, garçom e administração do restaurante.",
    id: "/equipe",
    start_url: "/equipe",
    scope: "/",
    icons: [...ICONES_EQUIPE],
    background_color: "#FFFFFF",
    theme_color: "#EAE2D6",
  };
}

/** App do cliente: instalado na mesa, abre direto no cardápio dela. Sem mesa válida, vira o app da equipe. */
export function manifestoDaMesa(slug: string, tela: string) {
  const mesa = /^mesa-([1-9]\d{0,3})$/.exec(tela)?.[1];
  if (!mesa) return manifestoDaEquipe();
  return {
    ...BASE,
    name: "Cardápio",
    short_name: "Cardápio",
    description: "Cardápio, pedidos e conta pelo celular.",
    id: `/r/${slug}/mesa`,
    start_url: `/r/${slug}/mesa/${mesa}`,
    scope: `/r/${slug}/`,
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
  };
}
