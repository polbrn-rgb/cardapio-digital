"use client";

let audio: AudioContext | null = null;

/** Precisa ser chamado num toque do usuário (regra dos navegadores para tocar som). */
export function liberarSom(): void {
  audio ??= new AudioContext();
  void audio.resume();
}

/** Libera o som no primeiro toque em qualquer lugar da tela (sem precisar de botão). */
export function liberarSomNoPrimeiroToque(): () => void {
  const liberar = () => liberarSom();
  window.addEventListener("pointerdown", liberar, { once: true });
  return () => window.removeEventListener("pointerdown", liberar);
}

/** Dois bipes curtos e suaves para pedido novo. */
export function tocarPedidoNovo(): void {
  bipes([0, 0.18]);
}

/** Chama atenção da equipe: vibra (Android) e toca três bipes (onde o som já foi liberado). */
export function alertar(): void {
  navigator.vibrate?.([400, 150, 400, 150, 400]);
  bipes([0, 0.2, 0.4]);
}

function bipes(atrasos: number[]): void {
  if (!audio) return;
  atrasos.forEach((atraso) => {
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
