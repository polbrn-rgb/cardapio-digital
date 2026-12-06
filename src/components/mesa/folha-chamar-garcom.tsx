"use client";

import { useTextos } from "@/i18n";

interface Props {
  mesa: number;
  onChamar: () => void;
  onCancelar: () => void;
}

/** Confirmação antes de chamar o garçom: evita chamados por toque sem querer. */
export function FolhaChamarGarcom({ mesa, onChamar, onCancelar }: Props) {
  const t = useTextos();
  return (
    <div className="flex flex-col gap-3 pb-[env(safe-area-inset-bottom)]">
      <p className="text-texto-suave">{t.confirmarGarcomTexto(mesa)}</p>
      <button type="button" onClick={onChamar} className="h-14 rounded-[18px] bg-escuro font-bold text-sobre-escuro">{t.simChamar}</button>
      <button type="button" onClick={onCancelar} className="h-12 rounded-[18px] bg-superficie font-semibold">{t.cancelar}</button>
    </div>
  );
}
