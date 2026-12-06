import { IconeSino } from "../icones";

interface Props {
  restaurante: string;
  logoUrl?: string;
  mesa: number;
  cliente: string;
  onChamarGarcom: () => void;
}

function iniciais(nome: string): string {
  return nome.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

export function CabecalhoMesa({ restaurante, logoUrl, mesa, cliente, onChamarGarcom }: Props) {
  return (
    <header className="flex items-center gap-3">
      <div aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-controle bg-destaque font-extrabold text-sobre-destaque">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo pequena, já comprimida no upload */}
        {logoUrl ? <img src={logoUrl} alt="" className="size-full object-cover" /> : iniciais(restaurante)}
      </div>
      <div className="flex flex-1 flex-col">
        <span className="font-bold">{restaurante}</span>
        <span className="text-[13px] text-texto-suave">Mesa {mesa} · Olá, {cliente}</span>
      </div>
      <button type="button" aria-label="Chamar garçom" onClick={onChamarGarcom}
        className="flex size-11 items-center justify-center rounded-controle bg-superficie">
        <IconeSino />
      </button>
    </header>
  );
}
