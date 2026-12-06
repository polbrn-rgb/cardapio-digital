import { manifestoDaTela } from "@/domain/manifesto";

export async function GET(req: Request, { params }: RouteContext<"/r/[slug]/manifesto">) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return new Response("Não encontrado", { status: 404 });
  const tela = new URL(req.url).searchParams.get("tela") ?? "";
  return Response.json(manifestoDaTela(slug, tela), { headers: { "Content-Type": "application/manifest+json" } });
}
