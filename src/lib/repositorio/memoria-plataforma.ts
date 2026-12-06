import { SLUG_DEMO, type Estado } from "./estado-memoria";
import type { RepositorioPlataforma, RestaurantePlataforma } from "./tipos-plataforma";

/** Painel do dono na versão em memória. Segue as regras de supabase/migrations/0009. Na memória, quem está logado é o dono. */
export function criarPlataformaMemoria(estado: Estado): RepositorioPlataforma {
  const demo = (): RestaurantePlataforma => ({
    slug: SLUG_DEMO, nome: estado.loja.marca.nome, assinatura: { ...estado.loja.assinatura },
    adminEmail: estado.loja.equipe.find((m) => m.papel === "admin")?.email ?? null,
  });
  return {
    souDono: async () => true,
    restaurantes: async () => [demo(), ...structuredClone(estado.outrosRestaurantes)],
    async criarRestaurante({ slug, nome, pagoAte }, admin) {
      if (!nome.trim() || nome.trim().length > 60) throw new Error("Nome inválido.");
      if (slug === SLUG_DEMO || estado.outrosRestaurantes.some((r) => r.slug === slug)) throw new Error("Esse endereço já está em uso.");
      estado.outrosRestaurantes.push({ slug, nome: nome.trim(), adminEmail: admin.email, assinatura: { pagoAte, bloqueado: false } });
    },
    async atualizarAssinatura(slug, assinatura) {
      if (slug === SLUG_DEMO) return void (estado.loja.assinatura = { ...assinatura });
      const r = estado.outrosRestaurantes.find((x) => x.slug === slug);
      if (!r) throw new Error("Restaurante não encontrado.");
      r.assinatura = { ...assinatura };
    },
  };
}
