import { redirect } from "next/navigation";
import { metadadosDaTela } from "@/lib/metadados";
import { PainelCozinha } from "@/components/cozinha/painel-cozinha";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { repositorioEquipe, usuarioAtual } from "@/lib/auth/sessao";

export default async function CozinhaPage({ params }: PageProps<"/r/[slug]/cozinha">) {
  const { slug } = await params;
  if (!(await usuarioAtual())) redirect(`/equipe/entrar?volta=/r/${slug}/cozinha`);
  const inicial = await (await repositorioEquipe()).painel(slug).catch(() => null);
  return inicial ? <PainelCozinha slug={slug} inicial={inicial} /> : <SemAcesso />;
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/cozinha">) {
  return metadadosDaTela((await params).slug, "cozinha", "Cozinha");
}
