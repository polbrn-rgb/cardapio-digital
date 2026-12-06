import { notFound } from "next/navigation";
import { AppMesa } from "@/components/mesa/app-mesa";
import { repositorio } from "@/lib/repositorio";
import { fresco } from "@/themes/fresco";
import { varsDaMarca } from "@/themes/tema";

export default async function MesaPage({ params }: PageProps<"/r/[slug]/mesa/[n]">) {
  const { slug, n } = await params;
  const mesa = Number(n);
  const cardapio = Number.isInteger(mesa) && mesa > 0 ? await repositorio().carregarCardapio(slug, mesa) : null;
  if (!cardapio) notFound();
  return (
    <div style={varsDaMarca(fresco, cardapio.restaurante.corDestaque)}>
      <AppMesa cardapio={cardapio} />
    </div>
  );
}
