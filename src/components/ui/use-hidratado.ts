import { useSyncExternalStore } from "react";

const nada = () => () => {};

/** false no HTML do servidor, true depois que o React assume a tela. Evita envio de formulário antes da hora. */
export function useHidratado(): boolean {
  return useSyncExternalStore(nada, () => true, () => false);
}
