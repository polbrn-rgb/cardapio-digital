import Link from "next/link";
import { sairDaEquipe } from "@/app/equipe/acoes";
import { NOME_AREA, type Area, type Destino } from "@/domain/acesso";
import { Marca } from "@/components/ui/marca";

const DESCRICAO: Record<Area, string> = {
  admin: "Cardápio, marca, mesas, QR Codes e equipe",
  cozinha: "Pedidos chegando em tempo real",
  garcom: "Chamadas, contas e confirmação de mesas",
  caixa: "Cobrança das mesas, impressão e fechamento do dia",
};

const opcao = "flex min-h-16 flex-col justify-center rounded-card bg-superficie px-4 py-3 active:scale-[0.98] transition-transform";

interface Props { destinos: Destino[]; dono: boolean }

/** Depois do login: a pessoa escolhe em qual área entrar (só aparecem as liberadas para ela). */
export function EscolherArea({ destinos, dono }: Props) {
  const restaurantes = [...new Set(destinos.map((d) => d.slug))];
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-6 py-10">
      <Marca />
      <h1 className="font-titulo text-[30px] leading-tight font-bold tracking-wide uppercase">Onde você quer entrar?</h1>
      {dono && (
        <Link href="/plataforma" className={opcao.replace("bg-superficie", "bg-escuro text-sobre-escuro")}>
          <span className="font-bold">Painel da plataforma</span>
          <span className="text-sm">Restaurantes, acessos e mensalidades</span>
        </Link>
      )}
      {restaurantes.map((slug) => (
        <section key={slug} aria-label={destinos.find((d) => d.slug === slug)!.nome} className="flex flex-col gap-2">
          {restaurantes.length > 1 && <h2 className="text-sm font-bold text-texto-suave">{destinos.find((d) => d.slug === slug)!.nome}</h2>}
          {destinos.filter((d) => d.slug === slug).map((d) => (
            <Link key={d.url} href={d.url} className={opcao}>
              <span className="font-bold">{NOME_AREA[d.area]}</span>
              <span className="text-sm text-texto-suave">{DESCRICAO[d.area]}</span>
            </Link>
          ))}
        </section>
      ))}
      {!destinos.length && !dono && (
        <p className="text-texto-suave">Sua conta ainda não tem acesso a nenhuma área. Peça ao administrador do restaurante para liberar.</p>
      )}
      <div className="mt-auto flex gap-2">
        <Link href="/equipe/senha" className="flex min-h-11 flex-1 items-center justify-center rounded-controle text-sm font-semibold text-texto-suave">Trocar senha</Link>
        <form action={sairDaEquipe} className="flex-1">
          <button type="submit" className="min-h-11 w-full rounded-controle text-sm font-semibold text-texto-suave">Sair</button>
        </form>
      </div>
    </main>
  );
}
