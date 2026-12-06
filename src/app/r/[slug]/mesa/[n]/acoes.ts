"use server";

import { z } from "zod";
import type { ItemCarrinho } from "@/domain/tipos";
import { repositorio } from "@/lib/repositorio";
import type { Acesso, ContaMesa, TipoAlerta } from "@/lib/repositorio/tipos";
import { executar, type Resultado } from "@/lib/resultado";


const acessoValido = z.object({
  slug: z.string().regex(/^[a-z0-9-]{2,40}$/),
  mesa: z.number().int().min(1).max(9999),
  dispositivo: z.string().min(8).max(64),
});

const itensValidos = z.array(z.object({
  produtoId: z.string().min(1).max(64),
  qtd: z.number().int().min(1).max(50),
  adicionais: z.array(z.object({ id: z.string().min(1).max(64) })).max(20),
  obs: z.string().max(140).optional(),
})).min(1).max(50);


export async function entrarNaMesa(acesso: Acesso, nome: string) {
  return executar(() => repositorio().abrirMesa(acessoValido.parse(acesso), z.string().max(60).parse(nome)));
}

/** Só os ids vão ao banco: preços e nomes são sempre os do cardápio. */
export async function enviarPedido(acesso: Acesso, itens: ItemCarrinho[]) {
  return executar(() => repositorio().fazerPedido(acessoValido.parse(acesso),
    itensValidos.parse(itens).map((i) => ({ produtoId: i.produtoId, qtd: i.qtd, obs: i.obs, adicionais: i.adicionais.map((a) => a.id) }))));
}

export async function buscarConta(acesso: Acesso): Promise<Resultado<ContaMesa>> {
  return executar(() => repositorio().verConta(acessoValido.parse(acesso)));
}

export async function criarAlerta(acesso: Acesso, tipo: TipoAlerta) {
  return executar(() => repositorio().criarAlerta(acessoValido.parse(acesso), z.enum(["garcom", "conta"]).parse(tipo)));
}
