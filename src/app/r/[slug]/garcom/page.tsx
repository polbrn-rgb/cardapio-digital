import { metadadosDaTela } from "@/lib/metadados";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { PainelGarcom } from "@/components/garcom/painel-garcom";
import { acessoDaArea } from "@/lib/auth/acesso";
import { repositorioEquipe } from "@/lib/auth/sessao";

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
  const acesso = await acessoDaArea(slug, "garcom");
  if (!acesso.ok) return <SemAcesso motivo={acesso.motivo} />;
  const inicial = await carregar(slug);
  return inicial ? <PainelGarcom slug={slug} inicial={inicial} /> : <SemAcesso />;
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/garcom">) {
  return metadadosDaTela((await params).slug, "garcom", "Garçom");
}
