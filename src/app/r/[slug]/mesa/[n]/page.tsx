import { notFound } from "next/navigation";
import { AppMesa } from "@/components/mesa/app-mesa";
import { ComTema } from "@/components/ui/com-tema";
import { repositorio } from "@/lib/repositorio";
import { temaPorId } from "@/themes";

export default async function MesaPage({ params }: PageProps<"/r/[slug]/mesa/[n]">) {
  const { slug, n } = await params;
  const mesa = Number(n);
  const cardapio = Number.isInteger(mesa) && mesa > 0 ? await repositorio().carregarCardapio(slug, mesa) : null;
  if (!cardapio) notFound();
  const { tema, corDestaque } = cardapio.restaurante;
  return (
    <ComTema tema={temaPorId(tema)} cor={corDestaque} className="min-h-dvh">
      <AppMesa cardapio={cardapio} />
    </ComTema>
  );
}
