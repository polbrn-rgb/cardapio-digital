import type { RascunhoSabores } from "@/domain/rascunho-sabores";
import { Contador } from "../ui/contador";
import { campo } from "./estilo";

interface Props {
  sabores: RascunhoSabores;
  precoProduto: string;
  onMudar: (sabores: RascunhoSabores) => void;
}

/** Sabores do produto (ex.: suco de Laranja, Uva). Por padrão todos custam o preço do produto. */
export function EditorSabores({ sabores, precoProduto, onMudar }: Props) {
  const { lista, porSabor } = sabores;
  const maximo = Math.min(Number(sabores.maximo) || 1, Math.max(lista.length, 1));
  const mudarLista = (nova: RascunhoSabores["lista"]) =>
    onMudar({ ...sabores, lista: nova, maximo: String(Math.min(maximo, Math.max(nova.length, 1))) });
  const mudar = (i: number, parte: Partial<RascunhoSabores["lista"][number]>) => mudarLista(lista.map((l, j) => (j === i ? { ...l, ...parte } : l)));
  const novo = () => mudarLista([...lista, { nome: "", preco: porSabor ? precoProduto : "", esgotado: false }]);
  const alternarPreco = (ligado: boolean) =>
    onMudar({ ...sabores, porSabor: ligado, lista: lista.map((l) => ({ ...l, preco: ligado && !l.preco ? precoProduto : l.preco })) });

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-bold">Sabores</legend>
      <p className="text-sm text-texto-suave">Para sucos, sorvetes, pizzas… O cliente escolhe o sabor antes de pedir.</p>
      {lista.map((l, i) => (
        <div key={l.id ?? `novo-${i}`} className="flex flex-col gap-2 rounded-controle border border-superficie p-2">
          <div className="flex gap-2">
            <input aria-label={`Sabor ${i + 1}`} value={l.nome} maxLength={40} placeholder="Ex.: Laranja" enterKeyHint="next"
              autoFocus={i === lista.length - 1 && !l.nome && !l.id}
              onChange={(e) => mudar(i, { nome: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (l.nome.trim() && i === lista.length - 1) novo(); } }}
              className={`${campo} flex-1`} />
            <button type="button" aria-label={`Remover sabor ${i + 1}`} onClick={() => mudarLista(lista.filter((_, j) => j !== i))}
              className="size-12 shrink-0 rounded-controle bg-superficie text-xl">×</button>
          </div>
          <div className="flex items-center gap-2">
            {porSabor && (
              <label className="flex items-center gap-2 text-sm font-semibold">R$
                <input aria-label={`Preço do sabor ${i + 1}`} value={l.preco} inputMode="decimal" placeholder="0,00"
                  onChange={(e) => mudar(i, { preco: e.target.value })} className={`${campo} w-28! text-right`} />
              </label>
            )}
            <label className="ml-auto flex min-h-11 items-center gap-3 px-2 text-sm font-semibold">
              <input type="checkbox" aria-label={`Esgotado: sabor ${i + 1}`} checked={l.esgotado}
                onChange={(e) => mudar(i, { esgotado: e.target.checked })} className="size-5 accent-destaque" />
              Esgotado
            </label>
          </div>
        </div>
      ))}
      {lista.length < 20 && (
        <button type="button" onClick={novo} className="h-11 self-start rounded-controle px-1 text-sm font-bold text-destaque">+ Sabor</button>
      )}
      {lista.length > 0 && (
        <>
          <label className="flex min-h-14 items-center gap-3 rounded-controle bg-superficie px-4 py-2 font-semibold">
            <input type="checkbox" checked={porSabor} onChange={(e) => alternarPreco(e.target.checked)} className="size-5 accent-destaque" />
            <span className="flex flex-col">Preço diferente por sabor
              <span className="text-sm font-normal text-texto-suave">Desmarcado, todos custam o preço do produto.</span></span>
          </label>
          <div className="flex items-center justify-between gap-3 rounded-controle bg-superficie px-4 py-2">
            <span className="text-sm font-semibold">Sabores que o cliente pode escolher</span>
            <Contador valor={maximo} minimo={1} maximo={lista.length} onMudar={(n) => onMudar({ ...sabores, maximo: String(n) })}
              rotuloMenos="Menos sabores por pedido" rotuloMais="Mais sabores por pedido" />
          </div>
          {porSabor && maximo > 1 && <p className="text-sm text-texto-suave">Com mais de um sabor, cobra o preço do sabor mais caro.</p>}
        </>
      )}
    </fieldset>
  );
}
