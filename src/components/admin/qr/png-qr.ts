import { PNG_A6, type OpcoesQr } from "@/domain/qr";
import { matrizQr } from "@/lib/qr/matriz";
import { LOGO_QR, MARGEM_QR } from "./qr-svg";
import type { DadosCartao } from "./cartao-qr";

function carregar(src: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => ok(img);
    img.onerror = () => ok(null); // sem a logo o QR continua lendo
    img.src = src;
  });
}

/** Desenha o QR (e a logo central) num quadrado de `lado` px a partir de (x, y). */
function desenharQr(ctx: CanvasRenderingContext2D, d: DadosCartao, o: OpcoesQr, logo: HTMLImageElement | null, x: number, y: number, lado: number) {
  const m = matrizQr(d.url, !!logo);
  const total = m.tamanho + MARGEM_QR * 2;
  // Módulos de tamanho inteiro e alinhados ao pixel: sem listras de antialiasing e todos iguais.
  const celula = Math.floor(lado / total);
  const area = celula * total;
  x = Math.round(x + (lado - area) / 2);
  y = Math.round(y + (lado - area) / 2);
  lado = area;
  ctx.fillStyle = o.corFundo;
  ctx.fillRect(x, y, lado, lado);
  ctx.fillStyle = o.corModulos;
  for (let l = 0; l < m.tamanho; l++) for (let c = 0; c < m.tamanho; c++) {
    if (m.escuro(l, c)) ctx.fillRect(x + (c + MARGEM_QR) * celula, y + (l + MARGEM_QR) * celula, celula, celula);
  }
  if (!logo) return;
  const l = Math.round(lado * LOGO_QR);
  const p = Math.round((lado - l) / 2);
  ctx.fillStyle = o.corFundo;
  ctx.fillRect(x + p - celula * 0.4, y + p - celula * 0.4, l + celula * 0.8, l + celula * 0.8);
  ctx.drawImage(logo, x + p, y + p, l, l);
}

function texto(ctx: CanvasRenderingContext2D, t: string, y: number, tamanho: number, peso: number, fonte: string) {
  ctx.font = `${peso} ${tamanho}px ${fonte}`;
  ctx.textBaseline = "middle";
  ctx.fillText(t, PNG_A6.largura / 2, y, PNG_A6.largura * 0.88);
}

function desenharA6(ctx: CanvasRenderingContext2D, d: DadosCartao, o: OpcoesQr, logo: HTMLImageElement | null) {
  const u = PNG_A6.largura / 100; // 1% da largura, igual ao `cqw` da prévia
  const fonte = getComputedStyle(document.body).fontFamily;
  ctx.fillStyle = o.corFundo;
  ctx.fillRect(0, 0, PNG_A6.largura, PNG_A6.altura);
  ctx.lineWidth = 0.8 * u;
  ctx.strokeStyle = o.corModulos;
  ctx.beginPath();
  ctx.roundRect(0.4 * u, 0.4 * u, PNG_A6.largura - 0.8 * u, PNG_A6.altura - 0.8 * u, 6 * u);
  ctx.stroke();
  ctx.fillStyle = o.corModulos;
  ctx.textAlign = "center";
  let y = (150 - 107) / 2; // bloco de 107 cqw centrado na folha de 150 cqw
  texto(ctx, d.nome, (y + 3) * u, 5 * u, 600, fonte);
  texto(ctx, `Mesa ${d.numero}`, (y + 9 + 7) * u, 13 * u, 800, fonte);
  y += 9 + 14 + 3;
  desenharQr(ctx, d, o, logo, 14 * u, y * u, 72 * u);
  texto(ctx, o.legenda, (y + 72 + 3 + 3) * u, 5 * u, 400, fonte);
}

/** Gera o PNG da mesa: folha A6 a 300 dpi ou só o QR (1024 px), conforme o tamanho escolhido. */
export async function gerarPng(d: DadosCartao, o: OpcoesQr): Promise<Blob> {
  const logo = o.logo && d.logoUrl ? await carregar(d.logoUrl) : null;
  const canvas = document.createElement("canvas");
  const a6 = o.tamanho === "a6";
  canvas.width = a6 ? PNG_A6.largura : 1024;
  canvas.height = a6 ? PNG_A6.altura : 1024;
  const ctx = canvas.getContext("2d")!;
  if (a6) desenharA6(ctx, d, o, logo);
  else desenharQr(ctx, d, o, logo, 0, 0, 1024);
  return new Promise((ok, falha) => canvas.toBlob((b) => (b ? ok(b) : falha(new Error("png"))), "image/png"));
}

export async function baixarPng(d: DadosCartao, o: OpcoesQr) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(await gerarPng(d, o));
  a.download = `qr-mesa-${d.numero}-${o.tamanho}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
