"use server";

import { z } from "zod";
import { repositorioEquipe } from "@/lib/auth/sessao";
import type { ContaMesa, MesaAberta, Painel } from "@/lib/repositorio/tipos";
import type { Resultado } from "./mesa/[n]/acoes";

const id = z.string().min(1).max(64);

async function executar<T>(acao: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return { ok: true, dados: await acao() };
  } catch (e) {
    return { ok: false, erro: e instanceof Error ? e.message : "Erro inesperado." };
  }
}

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

export async function listarMesas(slug: string): Promise<Resultado<MesaAberta[]>> {
  return executar(async () => (await repositorioEquipe()).mesasAbertas(z.string().max(40).parse(slug)));
}

export async function verContaDaMesa(tabId: string): Promise<Resultado<ContaMesa>> {
  return executar(async () => (await repositorioEquipe()).contaDaMesa(id.parse(tabId)));
}

export async function fecharMesa(tabId: string) {
  return executar(async () => (await repositorioEquipe()).fecharMesa(id.parse(tabId)));
}
