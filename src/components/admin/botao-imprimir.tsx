"use client";

export function BotaoImprimir() {
  return (
    <button type="button" onClick={() => window.print()}
      className="h-12 rounded-controle bg-escuro px-5 font-bold text-sobre-escuro print:hidden">Imprimir</button>
  );
}
