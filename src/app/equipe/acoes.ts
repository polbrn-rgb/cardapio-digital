"use server";

import { redirect } from "next/navigation";
import { origem } from "@/lib/origem";
import { z } from "zod";
import { validarNovaSenha } from "@/domain/senha";
import { entrar, pedirNovaSenha, precisaTrocarSenha, sair, trocarSenha } from "@/lib/auth/sessao";

const destinoSeguro = (volta: string | null) => (volta && /^\/(r\/[a-z0-9-]+\/[a-z]+|plataforma)$/.test(volta) ? volta : null);

export async function entrarEquipe(email: string, senha: string, volta: string | null): Promise<string> {
  const dados = z.object({ email: z.string().email().max(200), senha: z.string().min(1).max(200) }).safeParse({ email, senha });
  if (!dados.success) return "E-mail ou senha incorretos.";
  const erro = await entrar(dados.data.email, dados.data.senha);
  if (erro) return erro;
  if (await precisaTrocarSenha()) redirect("/equipe/senha"); // entrou com senha provisória
  redirect(destinoSeguro(volta) ?? "/equipe"); // a tela /equipe mostra as áreas liberadas
}

export async function sairDaEquipe() {
  await sair();
  redirect("/equipe/entrar");
}

/** Salva a senha escolhida pela própria pessoa. Devolve o erro; se deu certo, vai para a escolha de área. */
export async function salvarNovaSenha(senha: string, confirmacao: string): Promise<string> {
  const erro = validarNovaSenha(String(senha), String(confirmacao)) ?? (await trocarSenha(senha));
  if (erro) return erro;
  redirect("/equipe");
}

/** Pede o e-mail de recuperação. A resposta é sempre a mesma, para não revelar quais e-mails têm conta. */
export async function esqueciSenha(email: string): Promise<void> {
  const dados = z.string().email().max(200).safeParse(email.trim().toLowerCase());
  if (dados.success) await pedirNovaSenha(dados.data, `${await origem()}/auth/confirmar`).catch(() => undefined);
}
