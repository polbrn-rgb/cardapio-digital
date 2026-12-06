"use client";

let audio: AudioContext | null = null;

/** Precisa ser chamado num toque do usuário (regra dos navegadores para tocar som). */
export function liberarSom(): void {
  audio ??= new AudioContext();
  void audio.resume();
}

/** Dois bipes curtos e suaves para pedido novo. */
export function tocarPedidoNovo(): void {
  if (!audio) return;
  [0, 0.18].forEach((atraso) => {
    const osc = audio!.createOscillator();
    const volume = audio!.createGain();
    osc.frequency.value = 880;
    volume.gain.setValueAtTime(0.0001, audio!.currentTime + atraso);
    volume.gain.exponentialRampToValueAtTime(0.25, audio!.currentTime + atraso + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, audio!.currentTime + atraso + 0.15);
    osc.connect(volume).connect(audio!.destination);
    osc.start(audio!.currentTime + atraso);
    osc.stop(audio!.currentTime + atraso + 0.16);
  });
}
