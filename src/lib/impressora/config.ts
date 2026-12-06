import { z } from "zod";

export type Conexao = "navegador" | "serial" | "usb" | "bluetooth";
export type Uso = "cozinha" | "caixa";

const esquema = z.object({
  conexao: z.enum(["navegador", "serial", "usb", "bluetooth"]).catch("navegador"),
  largura: z.union([z.literal(58), z.literal(80)]).catch(80),
  /** Cozinha: imprime sozinho cada pedido confirmado. Caixa: imprime a conferência ao fechar a mesa. */
  automatico: z.boolean().catch(false),
  /** Abre a gaveta de dinheiro ao receber em dinheiro (só ESC/POS direto). */
  gaveta: z.boolean().catch(false),
});

export type ConfigImpressora = z.infer<typeof esquema>;
export const CONFIG_PADRAO: ConfigImpressora = { conexao: "navegador", largura: 80, automatico: false, gaveta: false };

/** Cada computador ou celular guarda a própria impressora (cozinha e caixa separados). */
const chave = (uso: Uso) => `impressora:${uso}`;

export function lerConfig(uso: Uso): ConfigImpressora {
  try {
    return esquema.parse(JSON.parse(localStorage.getItem(chave(uso)) ?? "{}"));
  } catch {
    return CONFIG_PADRAO;
  }
}

export function salvarConfig(uso: Uso, config: ConfigImpressora): void {
  localStorage.setItem(chave(uso), JSON.stringify(config));
}
