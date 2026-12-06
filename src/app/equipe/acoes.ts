"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { entrar, sair } from "@/lib/auth/sessao";

const destinoSeguro = (volta: string | null) => (volta && /^\/(r\/[a-z0-9-]+\/[a-z]+|plataforma)$/.test(volta) ? volta : null);

export async function entrarEquipe(email: string, senha: string, volta: string | null): Promise<string> {
  const dados = z.object({ email: z.string().email().max(200), senha: z.string().min(1).max(200) }).safeParse({ email, senha });
  if (!dados.success) return "E-mail ou senha incorretos.";
  const erro = await entrar(dados.data.email, dados.data.senha);
  if (erro) return erro;
  redirect(destinoSeguro(volta) ?? "/equipe"); // a tela /equipe mostra as áreas liberadas
}

export async function sairDaEquipe() {
  await sair();
  redirect("/equipe/entrar");
}
