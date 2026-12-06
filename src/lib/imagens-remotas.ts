/** Endereços de foto que o next/image pode otimizar: só o bucket público "fotos" do nosso Supabase. */
export function padroesDeFotos(urlSupabase: string | undefined) {
  if (!urlSupabase) return [];
  return [{ protocol: "https" as const, hostname: new URL(urlSupabase).hostname, pathname: "/storage/v1/object/public/fotos/**" }];
}
