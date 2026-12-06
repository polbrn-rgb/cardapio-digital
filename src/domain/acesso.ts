/** Quem entra em qual tela da equipe. O admin (um por restaurante) entra em tudo; o resto só nas áreas marcadas. */
export type Area = "admin" | "cozinha" | "garcom" | "caixa";
export type AreaEquipe = Exclude<Area, "admin">;
export type Papel = "admin" | "equipe";

export const AREAS_EQUIPE: AreaEquipe[] = ["cozinha", "garcom", "caixa"];
export const NOME_AREA: Record<Area, string> = { admin: "Administrador", cozinha: "Cozinha", garcom: "Garçom", caixa: "Caixa" };

export interface AcessoEquipe { papel: Papel; areas: AreaEquipe[] }

export function areasLiberadas({ papel, areas }: AcessoEquipe): Area[] {
  return papel === "admin" ? ["admin", ...AREAS_EQUIPE] : AREAS_EQUIPE.filter((a) => areas.includes(a));
}

export function podeEntrar(acesso: AcessoEquipe, area: Area): boolean {
  return areasLiberadas(acesso).includes(area);
}

export interface Destino { slug: string; nome: string; area: Area; url: string }

export function destinosDaEquipe(restaurantes: (AcessoEquipe & { slug: string; nome: string })[]): Destino[] {
  return restaurantes.flatMap(({ slug, nome, ...acesso }) =>
    areasLiberadas(acesso).map((area) => ({ slug, nome, area, url: `/r/${slug}/${area}` })));
}
