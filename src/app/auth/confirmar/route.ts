import { NextResponse, type NextRequest } from "next/server";
import { confirmarRecuperacao } from "@/lib/auth/sessao";

/** Link do e-mail "esqueci minha senha": entra com o token e manda escolher a senha nova. */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token_hash") ?? "";
  const ok = request.nextUrl.searchParams.get("type") === "recovery" && token.length > 0 && (await confirmarRecuperacao(token));
  return NextResponse.redirect(new URL(ok ? "/equipe/senha" : "/equipe/esqueci?expirado", request.url));
}
