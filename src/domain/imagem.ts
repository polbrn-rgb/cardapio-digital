/** Medidas para reduzir uma foto antes do upload: o lado maior fica em `limite`, sem ampliar. */
export function medidasReduzidas(largura: number, altura: number, limite: number) {
  const escala = Math.min(1, limite / Math.max(largura, altura));
  return { largura: Math.floor(largura * escala), altura: Math.floor(altura * escala) };
}
