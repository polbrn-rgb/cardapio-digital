"use server";

import { z } from "zod";
import { repositorioEquipe } from "@/lib/auth/sessao";
import { hojeNoBrasil } from "@/domain/assinatura";
import { FORMAS, type PagamentoDoDia } from "@/domain/caixa";
import type { CaixaMesa, ContaMesa, MesaAberta, Painel } from "@/lib/repositorio/tipos";
import { executar, type Resultado } from "@/lib/resultado";

const id = z.string().min(1).max(64);

export async function atualizarPainel(slug: string): Promise<Resultado<Painel>> {
  return executar(async () => (await repositorioEquipe()).painel(z.string().max(40).parse(slug)));
}

export async function confirmarMesa(tabId: string) {
  return executar(async () => (await repositorioEquipe()).confirmarMesa(id.parse(tabId)));
}

export async function atenderAlerta(alertaId: string) {
  return executar(async () => (await repositorioEquipe()).atenderAlerta(id.parse(alertaId)));
}

export async function concluirPedido(pedidoId: string) {
  return executar(async () => (await repositorioEquipe()).concluirPedido(id.parse(pedidoId)));
}

export async function entregarPedido(pedidoId: string) {
  return executar(async () => (await repositorioEquipe()).entregarPedido(id.parse(pedidoId)));
}

export async function listarMesas(slug: string): Promise<Resultado<MesaAberta[]>> {
  return executar(async () => (await repositorioEquipe()).mesasAbertas(z.string().max(40).parse(slug)));
}

export async function verContaDaMesa(tabId: string): Promise<Resultado<ContaMesa>> {
  return executar(async () => (await repositorioEquipe()).contaDaMesa(id.parse(tabId)));
}

export async function fecharMesa(tabId: string) {
  return executar(async () => (await repositorioEquipe()).fecharMesa(id.parse(tabId)));
}

export async function verCaixaDaMesa(tabId: string): Promise<Resultado<CaixaMesa>> {
  return executar(async () => (await repositorioEquipe()).caixaDaMesa(id.parse(tabId)));
}

const centavos = z.number().int().min(0).max(100_000_000);
const pagamento = z.object({ forma: z.enum(FORMAS), valor: centavos.min(1), troco: centavos });

export async function registrarPagamento(tabId: string, dados: unknown) {
  return executar(async () => (await repositorioEquipe()).registrarPagamento(id.parse(tabId), pagamento.parse(dados)));
}

/** Pagamentos de hoje (horário do Brasil), para o fechamento do caixa. */
export async function pagamentosDeHoje(slug: string): Promise<Resultado<{ dia: string; pagamentos: PagamentoDoDia[] }>> {
  return executar(async () => {
    const dia = hojeNoBrasil();
    return { dia, pagamentos: await (await repositorioEquipe()).pagamentosDoDia(z.string().max(40).parse(slug), dia) };
  });
}
