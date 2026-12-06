import { redirect } from "next/navigation";
import { metadadosDaTela } from "@/lib/metadados";
import { PainelAdmin } from "@/components/admin/painel-admin";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { repositorioAdmin, usuarioAtual } from "@/lib/auth/sessao";

export default async function AdminPage({ params }: PageProps<"/r/[slug]/admin">) {
  const { slug } = await params;
  if (!(await usuarioAtual())) redirect(`/equipe/entrar?volta=/r/${slug}/admin`);
  const dados = await (await repositorioAdmin()).dadosAdmin(slug).catch(() => null);
  return dados ? <PainelAdmin slug={slug} inicial={dados} /> : <SemAcesso />;
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/admin">) {
  return metadadosDaTela((await params).slug, "admin", "Admin");
}
