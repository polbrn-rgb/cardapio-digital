import { headers } from "next/headers";
import QRCode from "qrcode";
import { BotaoImprimir } from "@/components/admin/botao-imprimir";
import { SemAcesso } from "@/components/equipe/sem-acesso";
import { urlDaMesa } from "@/domain/mesas";
import { acessoDaArea } from "@/lib/auth/acesso";
import { repositorioAdmin } from "@/lib/auth/sessao";

async function origem() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

/** Folha para imprimir: um QR Code por mesa, que abre o cardápio já na mesa certa. */
export default async function QrCodesPage({ params }: PageProps<"/r/[slug]/admin/qrcodes">) {
  const { slug } = await params;
  const acesso = await acessoDaArea(slug, "admin");
  if (!acesso.ok) return <SemAcesso motivo={acesso.motivo} />;
  const dados = await (await repositorioAdmin()).dadosAdmin(slug).catch(() => null);
  if (!dados) return <SemAcesso />;
  const base = await origem();
  const mesas = await Promise.all(Array.from({ length: dados.mesas }, async (_, i) => ({
    numero: i + 1,
    svg: await QRCode.toString(urlDaMesa(base, slug, i + 1), { type: "svg", margin: 1, errorCorrectionLevel: "M" }),
  })));

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 print:p-0">
      <header className="mb-6 flex items-center justify-between gap-3 print:hidden">
        <h1 className="text-xl font-extrabold">QR Codes · {dados.mesas} mesas</h1>
        <BotaoImprimir />
      </header>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 print:grid-cols-3">
        {mesas.map((m) => (
          <li key={m.numero} aria-label={`QR da mesa ${m.numero}`}
            className="flex break-inside-avoid flex-col items-center gap-1 rounded-card border border-superficie p-4 text-center">
            <span className="text-sm font-semibold text-texto-suave">{dados.marca.nome}</span>
            <span className="text-2xl font-extrabold">Mesa {m.numero}</span>
            <div className="w-full max-w-40" dangerouslySetInnerHTML={{ __html: m.svg }} />
            <span className="text-xs text-texto-suave">Aponte a câmera para pedir</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
