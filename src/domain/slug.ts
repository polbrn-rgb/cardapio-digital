/** Endereço do restaurante (/r/[slug]). Mesmo formato exigido em supabase/migrations/0001. */
export const slugValido = (slug: string) => /^[a-z0-9-]{2,40}$/.test(slug);

export function sugerirSlug(nome: string): string {
  return nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 40).replace(/-+$/, "");
}
