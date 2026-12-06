import type { DadosAdmin } from "@/lib/repositorio/tipos-admin";
import type { Resultado } from "@/lib/resultado";

/** Aplica o resultado de uma ação do admin na tela; devolve se deu certo. */
export type Aplicar = (acao: Promise<Resultado<DadosAdmin>>, sucesso?: string) => Promise<boolean>;

export interface PropsAba {
  slug: string;
  dados: DadosAdmin;
  aplicar: Aplicar;
  avisar: (mensagem: string) => void;
}
