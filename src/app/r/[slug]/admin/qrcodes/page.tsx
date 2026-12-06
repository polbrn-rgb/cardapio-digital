import Link from "next/link";
import QRCode from "qrcode";
import { origem } from "@/lib/origem";
import { CartaoQr } from "@/components/admin/cartao-qr";
import { BotaoImprimir } from "@/components/admin/botao-imprimir";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { urlDaMesa } from "@/domain/mesas";
import { CARTAO_MM, opcoesQr } from "@/domain/qr";
import { acessoDaArea } from "@/lib/auth/acesso";
import { repositorioAdmin } from "@/lib/auth/sessao";

/** Folhas para imprimir: um cartão A6 (10,5 × 14,8 cm) por mesa, com o QR Code que abre o cardápio já na mesa certa. */
export default async function QrCodesPage({ params, searchParams }: PageProps<"/r/[slug]/admin/qrcodes">) {
  const { slug } = await params;
  const acesso = await acessoDaArea(slug, "admin");
  if (!acesso.ok) return <SemAcesso motivo={acesso.motivo} />;
  const dados = await (await repositorioAdmin()).dadosAdmin(slug).catch(() => null);
  if (!dados) return <SemAcesso />;
  const base = await origem();
  const logoUrl = (await searchParams).logo === "nao" ? undefined : dados.marca.logoUrl;
  const mesas = await Promise.all(Array.from({ length: dados.mesas }, async (_, i) => ({
    numero: i + 1,
    svg: await QRCode.toString(urlDaMesa(base, slug, i + 1), opcoesQr(Boolean(logoUrl))),
  })));

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 print:max-w-none print:p-0">
      <style>{`@page { size: ${CARTAO_MM.largura}mm ${CARTAO_MM.altura}mm; margin: 0 }`}</style>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="text-xl font-extrabold">QR Codes · {dados.mesas} mesas</h1>
        <BotaoImprimir />
        <p className="basis-full text-sm text-texto-suave">
          Cada cartão sai em papel A6 (10 × 15 cm). Na janela de impressão, escolha esse tamanho, margens “nenhuma” e escala 100%.
        </p>
        {dados.marca.logoUrl && (
          <nav aria-label="Logo no QR Code" className="flex gap-2 text-sm font-semibold">
            <Link href="?" aria-current={logoUrl ? "page" : undefined} className={opcao(Boolean(logoUrl))}>Com a logo</Link>
            <Link href="?logo=nao" aria-current={logoUrl ? undefined : "page"} className={opcao(!logoUrl)}>Sem a logo</Link>
          </nav>
        )}
      </header>
      <ul className="flex flex-wrap justify-center gap-6 print:block print:gap-0">
        {mesas.map((m) => (
          <CartaoQr key={m.numero} restaurante={dados.marca.nome} numero={m.numero} svg={m.svg} logoUrl={logoUrl} corDestaque={dados.marca.corDestaque} />
        ))}
      </ul>
    </main>
  );
}

const opcao = (ativa: boolean) => `flex min-h-11 items-center rounded-controle px-4 ${ativa ? "bg-escuro text-sobre-escuro" : "bg-superficie"}`;
