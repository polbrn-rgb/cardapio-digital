"use client";

import { useState } from "react";

interface Props {
  rotulo: string;
  confirmar: string;
  onConfirmar: () => void;
  className?: string;
}

/** Ação perigosa: o primeiro toque pede confirmação, o segundo executa. */
export function BotaoConfirmar({ rotulo, confirmar, onConfirmar, className = "" }: Props) {
  const [armado, setArmado] = useState(false);
  return (
    <button type="button" onClick={() => { setArmado(!armado); if (armado) onConfirmar(); }} onBlur={() => setArmado(false)}
      className={`${className} ${armado ? "font-bold text-red-700" : ""}`}>
      {armado ? confirmar : rotulo}
    </button>
  );
}
