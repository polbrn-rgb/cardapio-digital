"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Mensagem rápida (toast): cada aviso novo fica 3 s na tela, mesmo que outro tenha aparecido antes. */
export function useAviso(duracao = 3000): [string | null, (mensagem: string) => void] {
  const [aviso, setAviso] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const avisar = useCallback((mensagem: string) => {
    clearTimeout(timer.current);
    setAviso(mensagem);
    timer.current = setTimeout(() => setAviso(null), duracao);
  }, [duracao]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [aviso, avisar];
}
