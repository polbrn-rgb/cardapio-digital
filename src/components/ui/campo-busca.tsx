import { IconeBusca } from "../icones";

interface Props {
  valor: string;
  onMudar: (valor: string) => void;
  placeholder?: string;
}

export function CampoBusca({ valor, onMudar, placeholder = "Buscar no cardápio" }: Props) {
  return (
    <label className="flex h-[50px] items-center gap-2.5 rounded-2xl bg-superficie px-4 text-texto-suave">
      <IconeBusca width={18} height={18} />
      <span className="sr-only">Buscar no cardápio</span>
      <input type="search" value={valor} placeholder={placeholder} onChange={(e) => onMudar(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-texto outline-none placeholder:text-texto-suave" />
    </label>
  );
}
