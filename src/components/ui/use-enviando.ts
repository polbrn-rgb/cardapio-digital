import { useEffect, useState } from "react";

/**
 * Estado "enviando…" de um formulário. Volta a false quando a tela some: com cacheComponents o Next
 * guarda a tela anterior escondida (não desmonta), e o redirect da ação nunca devolve a promessa —
 * sem isso, ao apertar "voltar" o botão ficava travado em "Entrando…".
 */
export function useEnviando() {
  const [enviando, setEnviando] = useState(false);
  useEffect(() => () => setEnviando(false), []);
  return [enviando, setEnviando] as const;
}
