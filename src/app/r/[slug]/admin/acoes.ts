"use server";

import { z } from "zod";
import { PRECO_MAXIMO } from "@/domain/preco";
import { repositorioAdmin } from "@/lib/auth/sessao";
import { garantirUsuario, novaSenhaProvisoria } from "@/lib/auth/usuarios";
import type { DadosAdmin, RepositorioAdmin } from "@/lib/repositorio/tipos-admin";
import { executar, type Resultado } from "@/lib/resultado";

const slugValido = z.string().regex(/^[a-z0-9-]{2,40}$/);
const id = z.string().min(1).max(64);
const urlImagem = z.string().max(600_000).regex(/^(https:\/\/|data:image\/)/);
const produtoValido = z.object({
  id: id.optional(), categoriaId: id, nome: z.string().min(1).max(80), descricao: z.string().max(300).optional(),
  precoCentavos: z.number().int().min(0).max(PRECO_MAXIMO), fotoUrl: urlImagem.optional(), ativo: z.boolean(),
  maxSabores: z.number().int().min(1).max(20).optional(),
  // Sabores andam junto com os adicionais (marcados com `sabor`): até 20 de cada.
  adicionais: z.array(z.object({
    id: id.optional(), nome: z.string().min(1).max(40), precoCentavos: z.number().int().min(0).max(1_000_000),
    grupo: z.string().max(30).optional(), sabor: z.boolean().optional(), esgotado: z.boolean().optional(),
  })).max(40).refine((l) => l.filter((a) => a.sabor).length <= 20 && l.filter((a) => !a.sabor).length <= 20),
});
const marcaValida = z.object({
  nome: z.string().min(1).max(60), tema: z.enum(["fresco", "bistro", "noite", "compacto", "cartoes"]), corDestaque: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), logoUrl: urlImagem.optional(),
  config: z.object({ taxaServico: z.number().min(0).max(30), observacoes: z.boolean(), idiomas: z.array(z.enum(["pt", "en", "es"])).max(3) }),
});
const TIPOS_FOTO = ["image/webp", "image/jpeg", "image/png"];

/** Faz a mudança e devolve os dados atualizados, para a tela não precisar de outra ida ao servidor. */
function mudar(slug: string, acao: (repo: RepositorioAdmin, slug: string) => Promise<unknown>): Promise<Resultado<DadosAdmin>> {
  return executar(async () => {
    const s = slugValido.parse(slug);
    const repo = await repositorioAdmin();
    await acao(repo, s);
    return repo.dadosAdmin(s);
  });
}

export async function carregarAdmin(slug: string) {
  return executar(async () => (await repositorioAdmin()).dadosAdmin(slugValido.parse(slug)));
}

export async function salvarCategoria(slug: string, idCategoria: string | null, nome: string) {
  return mudar(slug, (repo, s) => repo.salvarCategoria(s, id.nullable().parse(idCategoria), z.string().max(40).parse(nome)));
}

export async function excluirCategoria(slug: string, idCategoria: string) {
  return mudar(slug, (repo) => repo.excluirCategoria(id.parse(idCategoria)));
}

export async function salvarProduto(slug: string, produto: unknown) {
  return mudar(slug, (repo, s) => repo.salvarProduto(s, produtoValido.parse(produto)));
}

export async function excluirProduto(slug: string, idProduto: string) {
  return mudar(slug, (repo) => repo.excluirProduto(id.parse(idProduto)));
}

export async function salvarMarca(slug: string, marca: unknown) {
  return mudar(slug, (repo, s) => repo.salvarMarca(s, marcaValida.parse(marca)));
}

const statusValido = z.object({ fotoUrl: urlImagem, legenda: z.string().max(120).optional() });

export async function postarStatus(slug: string, foto: unknown) {
  return mudar(slug, (repo, s) => repo.postarStatus(s, statusValido.parse(foto)));
}

export async function removerStatus(slug: string, idStatus: string) {
  return mudar(slug, (repo) => repo.removerStatus(id.parse(idStatus)));
}

export async function definirMesas(slug: string, total: number) {
  return mudar(slug, (repo, s) => repo.definirMesas(s, z.number().int().min(1).max(300).parse(total)));
}

export async function removerMembro(slug: string, userId: string) {
  return mudar(slug, (repo, s) => repo.removerMembro(s, id.parse(userId)));
}

/** Liga um e-mail à equipe. Se a pessoa ainda não tem conta, cria com senha provisória (mostrada uma vez ao admin). */
export async function adicionarMembro(slug: string, email: string, areas: string[]) {
  return executar(async () => {
    const s = slugValido.parse(slug);
    const dados = z.object({ email: z.string().email().max(200), areas: z.array(z.enum(["cozinha", "garcom", "caixa"])).min(1).max(3) })
      .parse({ email, areas });
    const repo = await repositorioAdmin();
    await repo.dadosAdmin(s); // garante que é admin antes de usar a chave secreta
    const usuario = await garantirUsuario(dados.email);
    await repo.adicionarMembro(s, usuario, dados.areas);
    return { dados: await repo.dadosAdmin(s), senhaProvisoria: usuario.senhaProvisoria };
  });
}

export async function enviarFoto(slug: string, formulario: FormData) {
  return executar(async () => {
    const foto = formulario.get("foto");
    if (!(foto instanceof Blob) || !TIPOS_FOTO.includes(foto.type) || foto.size > 2 * 1024 * 1024) throw new Error("Foto inválida (até 2 MB).");
    const repo = await repositorioAdmin();
    const { restauranteId } = await repo.dadosAdmin(slugValido.parse(slug));
    return repo.enviarFoto(restauranteId, foto);
  });
}

/** Gera uma senha provisória nova para alguém da equipe que esqueceu a dele (mostrada uma vez ao admin). */
export async function novaSenhaMembro(slug: string, userId: string) {
  return executar(async () => {
    const membro = (await (await repositorioAdmin()).dadosAdmin(slugValido.parse(slug))).equipe.find((m) => m.userId === id.parse(userId));
    if (!membro || membro.papel !== "equipe") throw new Error("Sem permissão.");
    return { email: membro.email, senha: await novaSenhaProvisoria(membro.userId, { soDeUmRestaurante: true }) };
  });
}
