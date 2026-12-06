import { metadadosDaTela } from "@/lib/metadados";
import { PainelAdmin } from "@/components/admin/painel-admin";
import { AvisoAssinatura } from "@/components/equipe/aviso-assinatura";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { acessoDaArea } from "@/lib/auth/acesso";
import { repositorioAdmin } from "@/lib/auth/sessao";

export default async function AdminPage({ params }: PageProps<"/r/[slug]/admin">) {
  const { slug } = await params;
  const acesso = await acessoDaArea(slug, "admin");
  if (!acesso.ok) return <SemAcesso motivo={acesso.motivo} />;
  const dados = await (await repositorioAdmin()).dadosAdmin(slug).catch(() => null);
  if (!dados) return <SemAcesso />;
  return (
    <>
      <AvisoAssinatura situacao={acesso.situacao} />
      <PainelAdmin slug={slug} inicial={dados} />
    </>
  );
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/admin">) {
  return metadadosDaTela((await params).slug, "admin", "Admin");
}
