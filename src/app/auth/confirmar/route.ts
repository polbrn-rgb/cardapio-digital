import { NextResponse, type NextRequest } from "next/server";
import { confirmarRecuperacao } from "@/lib/auth/sessao";

/** Link do e-mail "esqueci minha senha": entra e manda escolher a senha nova. */
export async function GET(request: NextRequest) {
  const busca = request.nextUrl.searchParams;
  const ok = await confirmarRecuperacao({ code: busca.get("code") ?? undefined, tokenHash: busca.get("token_hash") ?? undefined });
  return NextResponse.redirect(new URL(ok ? "/equipe/senha" : "/equipe/esqueci?expirado", request.url));
}
