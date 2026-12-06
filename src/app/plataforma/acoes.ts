"use server";

import { z } from "zod";
import { hojeNoBrasil, novoVencimento } from "@/domain/assinatura";
import { slugValido } from "@/domain/slug";
import { repositorioPlataforma } from "@/lib/auth/sessao";
import { garantirUsuario, novaSenhaProvisoria } from "@/lib/auth/usuarios";
import { executar } from "@/lib/resultado";

const slug = z.string().refine(slugValido, "Endereço inválido: use só letras minúsculas, números e hífen.");
const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();

/** Só o dono passa daqui; o banco confere de novo em cada função. */
async function exigirDono() {
  const repo = await repositorioPlataforma();
  if (!(await repo.souDono())) throw new Error("Sem permissão.");
  return repo;
}

/** Cria o restaurante e o administrador dele (com senha provisória, mostrada uma vez, se a conta for nova). */
export async function criarRestaurante(nome: string, endereco: string, email: string, pagoAte: string | null) {
  return executar(async () => {
    const d = z.object({ nome: z.string().trim().min(1).max(60), slug, email: z.string().email().max(200), pagoAte: data })
      .parse({ nome, slug: endereco, email, pagoAte });
    const repo = await exigirDono(); // antes de usar a chave secreta
    const admin = await garantirUsuario(d.email);
    await repo.criarRestaurante({ slug: d.slug, nome: d.nome, pagoAte: d.pagoAte }, admin);
    return { restaurantes: await repo.restaurantes(), senhaProvisoria: admin.senhaProvisoria };
  });
}

/** Soma meses pagos ao vencimento e tira o bloqueio. */
export async function registrarPagamento(endereco: string, meses: number) {
  return executar(async () => {
    const s = slug.parse(endereco);
    const n = z.number().int().min(1).max(12).parse(meses);
    const repo = await exigirDono();
    const atual = (await repo.restaurantes()).find((r) => r.slug === s);
    if (!atual) throw new Error("Restaurante não encontrado.");
    await repo.atualizarAssinatura(s, { pagoAte: novoVencimento(atual.assinatura.pagoAte, hojeNoBrasil(), n), bloqueado: false });
    return repo.restaurantes();
  });
}

export async function definirBloqueio(endereco: string, bloqueado: boolean) {
  return executar(async () => {
    const s = slug.parse(endereco);
    const repo = await exigirDono();
    const atual = (await repo.restaurantes()).find((r) => r.slug === s);
    if (!atual) throw new Error("Restaurante não encontrado.");
    await repo.atualizarAssinatura(s, { ...atual.assinatura, bloqueado: z.boolean().parse(bloqueado) });
    return repo.restaurantes();
  });
}

/** Senha provisória nova para o admin de um restaurante (mostrada uma vez ao dono). */
export async function novaSenhaAdmin(endereco: string) {
  return executar(async () => {
    const s = slug.parse(endereco);
    const repo = await exigirDono(); // antes de usar a chave secreta
    const email = (await repo.restaurantes()).find((r) => r.slug === s)?.adminEmail;
    if (!email) throw new Error("Esse restaurante não tem administrador.");
    const { id } = await garantirUsuario(email);
    return { email, senha: await novaSenhaProvisoria(id, { soDeUmRestaurante: false }) };
  });
}
