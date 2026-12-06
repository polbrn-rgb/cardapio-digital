import "server-only";
import { headers } from "next/headers";

/** Endereço do site no pedido atual (ex.: https://meusite.com), para montar links do QR e do e-mail. */
export async function origem(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}
