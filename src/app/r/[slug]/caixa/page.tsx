import { metadadosDaTela } from "@/lib/metadados";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { PainelCaixa } from "@/components/caixa/painel-caixa";
import { acessoDaArea } from "@/lib/auth/acesso";
import { repositorioEquipe } from "@/lib/auth/sessao";

async function carregar(slug: string) {
  try {
    const repo = await repositorioEquipe();
    const [mesas, restaurantes] = await Promise.all([repo.mesasAbertas(slug), repo.meusRestaurantes()]);
    return { mesas, restaurante: restaurantes.find((r) => r.slug === slug)?.nome ?? "" };
  } catch {
    return null;
  }
}

export default async function CaixaPage({ params }: PageProps<"/r/[slug]/caixa">) {
  const { slug } = await params;
  const acesso = await acessoDaArea(slug, "caixa");
  if (!acesso.ok) return <SemAcesso motivo={acesso.motivo} />;
  const inicial = await carregar(slug);
  return inicial ? <PainelCaixa slug={slug} restaurante={inicial.restaurante} inicial={inicial.mesas} /> : <SemAcesso />;
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/caixa">) {
  return metadadosDaTela((await params).slug, "caixa", "Caixa");
}
