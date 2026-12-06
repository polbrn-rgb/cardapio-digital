import { medidasReduzidas } from "@/domain/imagem";

/** Reduz a foto no próprio celular e converte para WebP (~100 KB) antes do upload. */
export async function comprimirFoto(arquivo: File, limite = 1200): Promise<Blob> {
  const bitmap = await createImageBitmap(arquivo);
  const { largura, altura } = medidasReduzidas(bitmap.width, bitmap.height, limite);
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close();
  const gerar = (tipo: string) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, 0.82));
  const webp = await gerar("image/webp");
  // navegadores antigos ignoram webp e devolvem png: aí usamos jpeg, que é menor
  const foto = webp?.type === "image/webp" ? webp : await gerar("image/jpeg");
  if (!foto) throw new Error("Não foi possível ler a foto.");
  return foto;
}
