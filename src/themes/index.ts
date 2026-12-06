import { bistro } from "./bistro";
import { fresco } from "./fresco";
import { noite } from "./noite";
import type { Tema, TemaId } from "./tema";

export const TEMAS: Record<TemaId, Tema> = { fresco, bistro, noite };
export const LISTA_TEMAS: Tema[] = [fresco, bistro, noite];

/** Tema pelo id salvo no banco; se vier algo desconhecido, usa o Fresco. */
export const temaPorId = (id: string | undefined): Tema => TEMAS[id as TemaId] ?? fresco;
