import { redirect } from "next/navigation";
import { destinosDaEquipe } from "@/domain/acesso";
import { EscolherArea } from "@/components/equipe/escolher-area";
import { repositorioEquipe, repositorioPlataforma, usuarioAtual } from "@/lib/auth/sessao";

export const metadata = { title: "Área da equipe" };

export default async function EquipePage() {
  if (!(await usuarioAtual())) redirect("/equipe/entrar");
  const [restaurantes, dono] = await Promise.all([
    (await repositorioEquipe()).meusRestaurantes().catch(() => []),
    (await repositorioPlataforma()).souDono(),
  ]);
  const destinos = destinosDaEquipe(restaurantes);
  if (destinos.length === 1 && !dono) redirect(destinos[0].url); // só uma área: entra direto
  return <EscolherArea destinos={destinos} dono={dono} />;
}
