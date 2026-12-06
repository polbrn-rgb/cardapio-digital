import type { Assinatura } from "@/domain/assinatura";

export interface RestaurantePlataforma {
  slug: string;
  nome: string;
  adminEmail: string | null;
  assinatura: Assinatura;
}

export interface NovoRestaurante { slug: string; nome: string; pagoAte: string | null }

/** O que o dono da plataforma (quem vende o sistema) pode fazer. As regras ficam em supabase/migrations/0009. */
export interface RepositorioPlataforma {
  souDono(): Promise<boolean>;
  restaurantes(): Promise<RestaurantePlataforma[]>;
  criarRestaurante(novo: NovoRestaurante, admin: { id: string; email: string }): Promise<void>;
  atualizarAssinatura(slug: string, assinatura: Assinatura): Promise<void>;
}
