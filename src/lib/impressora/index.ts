import { COLUNAS, type LinhaCupom } from "@/domain/cupom";
import { CMD, codificarEscPos } from "@/domain/escpos";
import type { ConfigImpressora } from "./config";
import { conectar, esquecer } from "./conexoes";
import { imprimirPeloNavegador } from "./navegador";

/** Imprime o cupom do jeito configurado. Devolve uma mensagem de erro para a tela, ou null se foi. */
export async function imprimir(linhas: LinhaCupom[], config: ConfigImpressora): Promise<string | null> {
  if (config.conexao === "navegador") {
    await imprimirPeloNavegador(linhas, config.largura);
    return null;
  }
  try {
    const impressora = await conectar(config.conexao);
    if (!impressora) return "Impressora não conectada. Toque em Impressora e depois em Conectar.";
    const bytes = codificarEscPos(linhas, COLUNAS[config.largura]);
    await impressora.enviar(bytes);
    return null;
  } catch {
    esquecer(config.conexao);
    return "Não consegui imprimir. Veja se a impressora está ligada, com papel e conectada.";
  }
}

/** Só abre a gaveta de dinheiro (impressão direta com a gaveta ligada); pela janela do navegador não dá. */
export async function abrirGaveta(config: ConfigImpressora): Promise<void> {
  const conexao = config.conexao;
  if (conexao === "navegador" || !config.gaveta) return;
  const impressora = await conectar(conexao).catch(() => null);
  await impressora?.enviar(Uint8Array.from([...CMD.iniciar, ...CMD.abrirGaveta])).catch(() => esquecer(conexao));
}

export { conectar, conexoesDisponiveis } from "./conexoes";
export { CONFIG_PADRAO, lerConfig, salvarConfig, type ConfigImpressora, type Conexao, type Uso } from "./config";
