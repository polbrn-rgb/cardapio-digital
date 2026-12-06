import { redirect } from "next/navigation";
import { TelaNovaSenha } from "@/components/equipe/tela-nova-senha";
import { precisaTrocarSenha, usuarioAtual } from "@/lib/auth/sessao";
import { salvarNovaSenha } from "../acoes";

export const metadata = { title: "Senha" };

export default async function SenhaPage() {
  if (!(await usuarioAtual())) redirect("/equipe/entrar");
  return <TelaNovaSenha obrigatoria={await precisaTrocarSenha()} onSalvar={salvarNovaSenha} />;
}
