/** Endereço que vai impresso no QR Code de cada mesa. */
export function urlDaMesa(origem: string, slug: string, mesa: number): string {
  return `${origem.replace(/\/+$/, "")}/r/${slug}/mesa/${mesa}`;
}
