import { metadadosDaTela } from "@/lib/metadados";
import { PainelCozinha } from "@/components/cozinha/painel-cozinha";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { acessoDaArea } from "@/lib/auth/acesso";
import { repositorioEquipe } from "@/lib/auth/sessao";

export default async function CozinhaPage({ params }: PageProps<"/r/[slug]/cozinha">) {
  const { slug } = await params;
  const acesso = await acessoDaArea(slug, "cozinha");
  if (!acesso.ok) return <SemAcesso motivo={acesso.motivo} />;
  const inicial = await (await repositorioEquipe()).painel(slug).catch(() => null);
  return inicial ? <PainelCozinha slug={slug} inicial={inicial} /> : <SemAcesso />;
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/cozinha">) {
  return metadadosDaTela((await params).slug, "cozinha", "Cozinha");
}
