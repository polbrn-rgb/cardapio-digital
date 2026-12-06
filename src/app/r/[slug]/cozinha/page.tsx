import { redirect } from "next/navigation";
import { PainelCozinha } from "@/components/cozinha/painel-cozinha";
import { repositorioEquipe, usuarioAtual } from "@/lib/auth/sessao";
import type { Painel } from "@/lib/repositorio/tipos";

export default async function CozinhaPage({ params }: PageProps<"/r/[slug]/cozinha">) {
  const { slug } = await params;
  if (!(await usuarioAtual())) redirect(`/equipe/entrar?volta=/r/${slug}/cozinha`);
  let inicial: Painel;
  try {
    inicial = await (await repositorioEquipe()).painel(slug);
  } catch {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6 text-center">
        <p className="max-w-xs text-texto-suave">Sua conta não tem acesso a este restaurante.</p>
      </main>
    );
  }
  return <PainelCozinha slug={slug} inicial={inicial} />;
}
