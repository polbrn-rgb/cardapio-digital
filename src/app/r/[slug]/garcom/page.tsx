import { redirect } from "next/navigation";
import { metadadosDaTela } from "@/lib/metadados";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { PainelGarcom } from "@/components/garcom/painel-garcom";
import { repositorioEquipe, usuarioAtual } from "@/lib/auth/sessao";

async function carregar(slug: string) {
  try {
    const repo = await repositorioEquipe();
    const [painel, mesas] = await Promise.all([repo.painel(slug), repo.mesasAbertas(slug)]);
    return { painel, mesas };
  } catch {
    return null;
  }
}

export default async function GarcomPage({ params }: PageProps<"/r/[slug]/garcom">) {
  const { slug } = await params;
  if (!(await usuarioAtual())) redirect(`/equipe/entrar?volta=/r/${slug}/garcom`);
  const inicial = await carregar(slug);
  return inicial ? <PainelGarcom slug={slug} inicial={inicial} /> : <SemAcesso />;
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/garcom">) {
  return metadadosDaTela((await params).slug, "garcom", "Garçom");
}
