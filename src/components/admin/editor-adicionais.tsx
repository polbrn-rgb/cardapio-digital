import type { RascunhoProduto } from "@/domain/rascunho-produto";
import { campo } from "./estilo";

type Linhas = RascunhoProduto["adicionais"];

/** Lista editável de adicionais do produto. Os que têm grupo viram escolhas obrigatórias do combo. */
export function EditorAdicionais({ linhas, onMudar }: { linhas: Linhas; onMudar: (linhas: Linhas) => void }) {
  const mudar = (i: number, parte: Partial<Linhas[number]>) => onMudar(linhas.map((l, j) => (j === i ? { ...l, ...parte } : l)));
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-bold">Adicionais e escolhas do combo</legend>
      <p className="text-sm text-texto-suave">Sem grupo, o cliente pode marcar à vontade. Com o mesmo grupo (ex.: Bebida), ele escolhe exatamente 1 opção.</p>
      <datalist id="grupos-combo">{[...new Set(linhas.map((l) => l.grupo?.trim()).filter(Boolean))].map((g) => <option key={g} value={g} />)}</datalist>
      {linhas.map((l, i) => (
        <div key={l.id ?? `novo-${i}`} className="flex flex-col gap-2 rounded-controle border border-superficie p-2">
          <div className="flex gap-2">
            <input aria-label={`Nome do adicional ${i + 1}`} value={l.nome} maxLength={40} placeholder="Ex.: Bacon"
              onChange={(e) => mudar(i, { nome: e.target.value })} className={`${campo} flex-1`} />
            <input aria-label={`Preço do adicional ${i + 1}`} value={l.preco} inputMode="decimal" placeholder="0,00"
              onChange={(e) => mudar(i, { preco: e.target.value })} className={`${campo} w-24! text-right`} />
            <button type="button" aria-label={`Remover adicional ${i + 1}`} onClick={() => onMudar(linhas.filter((_, j) => j !== i))}
              className="size-12 shrink-0 rounded-controle bg-superficie text-xl">×</button>
          </div>
          <input aria-label={`Grupo do adicional ${i + 1}`} value={l.grupo ?? ""} maxLength={30} list="grupos-combo"
            placeholder="Grupo do combo (opcional). Ex.: Bebida" onChange={(e) => mudar(i, { grupo: e.target.value })} className={campo} />
        </div>
      ))}
      {linhas.length < 20 && (
        <button type="button" onClick={() => onMudar([...linhas, { nome: "", preco: "" }])}
          className="h-11 self-start rounded-controle px-1 text-sm font-bold text-destaque">+ Adicional</button>
      )}
    </fieldset>
  );
}
