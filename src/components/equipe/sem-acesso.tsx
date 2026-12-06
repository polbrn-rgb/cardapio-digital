import Link from "next/link";
import type { MotivoSemAcesso } from "@/lib/auth/acesso";

const TEXTO: Record<MotivoSemAcesso, string> = {
  "sem-acesso": "Sua conta não tem acesso a esta área. Peça ao administrador do restaurante para liberar.",
  bloqueado: "O acesso deste restaurante está suspenso por falta de pagamento. Fale com o suporte para reativar.",
};

export function SemAcesso({ motivo = "sem-acesso" }: { motivo?: MotivoSemAcesso }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="max-w-xs text-texto-suave">{TEXTO[motivo]}</p>
      <Link href="/equipe" className="flex min-h-11 items-center rounded-controle bg-superficie px-4 text-sm font-semibold">Escolher outra área</Link>
    </main>
  );
}
