import { tempoDecorrido } from "@/domain/painel";
import type { AlertaPainel } from "@/lib/repositorio/tipos";
import { IconeConta, IconeSino } from "../icones";

interface Props {
  alertas: AlertaPainel[];
  agora: Date;
  onAtender: (id: string) => void;
}

const rotulo = { garcom: "Garçom", conta: "Conta" } as const;

/** Faixa discreta no topo: chamados de garçom e pedidos de conta, sem atrapalhar a cozinha. */
export function FaixaAlertas({ alertas, agora, onAtender }: Props) {
  if (alertas.length === 0) return null;
  return (
    <section aria-label="Chamados das mesas" className="flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
      {alertas.map((a) => {
        const Icone = a.tipo === "conta" ? IconeConta : IconeSino;
        return (
          <div key={a.id} className="flex shrink-0 items-center gap-2 rounded-full bg-escuro py-1 pr-1 pl-3 text-sm text-sobre-escuro">
            <Icone width={16} height={16} />
            <span className="font-bold">Mesa {a.mesa}</span>
            <span className="opacity-80">{rotulo[a.tipo]} · {tempoDecorrido(a.criadoEm, agora)}</span>
            <button type="button" onClick={() => onAtender(a.id)} aria-label={`Atendido: mesa ${a.mesa} (${rotulo[a.tipo]})`}
              className="ml-1 h-9 rounded-full bg-sobre-escuro px-3 text-xs font-bold text-escuro">Atendido</button>
          </div>
        );
      })}
    </section>
  );
}
