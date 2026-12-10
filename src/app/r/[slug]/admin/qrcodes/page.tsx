import { origem } from "@/lib/origem";
import { GeradorQr } from "@/components/admin/qr/gerador-qr";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { urlDaMesa } from "@/domain/mesas";
import { acessoDaArea } from "@/lib/auth/acesso";
import { repositorioAdmin } from "@/lib/auth/sessao";

/** Folha para imprimir: um QR Code por mesa, que abre o cardápio já na mesa certa. */
export default async function QrCodesPage({ params }: PageProps<"/r/[slug]/admin/qrcodes">) {
  const { slug } = await params;
  const acesso = await acessoDaArea(slug, "admin");
  if (!acesso.ok) return <SemAcesso motivo={acesso.motivo} />;
  const dados = await (await repositorioAdmin()).dadosAdmin(slug).catch(() => null);
  if (!dados) return <SemAcesso />;
  const base = await origem();
  const mesas = Array.from({ length: dados.mesas }, (_, i) => ({ numero: i + 1, url: urlDaMesa(base, slug, i + 1) }));
  return <GeradorQr slug={slug} nome={dados.marca.nome} logoUrl={dados.marca.logoUrl} mesas={mesas} />;
}
