import { notFound } from "next/navigation";
import { connection } from "next/server";
import { metadadosDaTela } from "@/lib/metadados";
import { hojeNoBrasil, liberada } from "@/domain/assinatura";
import { AppMesa } from "@/components/mesa/app-mesa";
import { ForaDoAr } from "@/components/mesa/fora-do-ar";
import { ComTema } from "@/components/ui/com-tema";
import { repositorio } from "@/lib/repositorio";
import { temaPorId } from "@/themes";

export default async function MesaPage({ params }: PageProps<"/r/[slug]/mesa/[n]">) {
  const { slug, n } = await params;
  const mesa = Number(n);
  await connection(); // lido na hora do pedido: o status (24 h) e a data de hoje dependem do relógio
  const cardapio = Number.isInteger(mesa) && mesa > 0 ? await repositorio().carregarCardapio(slug, mesa) : null;
  if (!cardapio) notFound();
  if (!liberada(cardapio.restaurante.assinatura, hojeNoBrasil())) return <ForaDoAr nome={cardapio.restaurante.nome} />;
  const { tema, corDestaque } = cardapio.restaurante;
  return (
    <ComTema tema={temaPorId(tema)} cor={corDestaque} className="min-h-dvh">
      <AppMesa cardapio={cardapio} />
    </ComTema>
  );
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/mesa/[n]">) {
  const { slug, n } = await params;
  return metadadosDaTela(slug, `mesa-${n}`, `Mesa ${n} · Cardápio`);
}
