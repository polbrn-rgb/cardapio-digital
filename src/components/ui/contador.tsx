interface Props {
  valor: number;
  onMudar: (valor: number) => void;
  rotuloMenos: string;
  rotuloMais: string;
  minimo?: number;
  maximo?: number;
}

export function Contador({ valor, onMudar, rotuloMenos, rotuloMais, minimo = 0, maximo = Infinity }: Props) {
  const botao = "flex size-11 items-center justify-center rounded-controle bg-superficie text-lg font-bold disabled:opacity-40";
  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label={rotuloMenos} className={botao} disabled={valor <= minimo} onClick={() => onMudar(valor - 1)}>−</button>
      <span className="min-w-6 text-center font-bold tabular-nums" aria-live="polite">{valor}</span>
      <button type="button" aria-label={rotuloMais} className={botao} disabled={valor >= maximo} onClick={() => onMudar(valor + 1)}>+</button>
    </div>
  );
}
