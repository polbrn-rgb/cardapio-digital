import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hojeNoBrasil, novoVencimento } from "@/domain/assinatura";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { PainelPlataforma } from "@/components/plataforma/painel-plataforma";
import { repositorioPlataforma, usuarioAtual } from "@/lib/auth/sessao";

export const metadata = { title: "Painel da plataforma" };

export default async function PlataformaPage() {
  if (!(await usuarioAtual())) redirect("/equipe/entrar?volta=/plataforma");
  const repo = await repositorioPlataforma();
  if (!(await repo.souDono())) return <SemAcesso />;
  await connection(); // a data de hoje é lida na hora do pedido
  const hoje = hojeNoBrasil();
  return <PainelPlataforma inicial={await repo.restaurantes()} hoje={hoje} vencimentoPadrao={novoVencimento(null, hoje, 1)} />;
}
