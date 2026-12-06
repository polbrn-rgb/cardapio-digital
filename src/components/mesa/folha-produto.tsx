"use client";

import { useState } from "react";
import { subtotalItem } from "@/domain/item";
import { formatarMoeda } from "@/domain/moeda";
import { useTextos } from "@/i18n";
import type { ItemCarrinho, Produto } from "@/domain/tipos";
import { Contador } from "../ui/contador";

interface Props {
  produto: Produto;
  onAdicionar: (item: ItemCarrinho) => void;
  observacoes?: boolean;
}

/** Conteúdo da gaveta de um produto: adicionais, observação e quantidade. */
export function FolhaProduto({ produto, onAdicionar, observacoes = true }: Props) {
  const t = useTextos();
  const [qtd, setQtd] = useState(1);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [obs, setObs] = useState("");
  const adicionais = (produto.adicionais ?? []).filter((a) => marcados.includes(a.id));
  const item: ItemCarrinho = {
    produtoId: produto.id, nome: produto.nome, precoCentavos: produto.precoCentavos, qtd, adicionais,
    ...(obs.trim() && { obs: obs.trim() }),
  };
  const alternar = (id: string) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  return (
    <div className="flex flex-col gap-5">
      {produto.descricao && <p className="text-texto-suave">{produto.descricao}</p>}
      {!!produto.adicionais?.length && (
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 font-bold">{t.adicionais}</legend>
          {produto.adicionais.map((a) => (
            <label key={a.id} className="flex min-h-12 items-center gap-3 rounded-controle bg-superficie px-4">
              <input type="checkbox" checked={marcados.includes(a.id)} onChange={() => alternar(a.id)} className="size-5 accent-destaque" />
              <span className="flex-1">{a.nome}</span>
              <span className="text-sm text-texto-suave">+ {formatarMoeda(a.precoCentavos)}</span>
            </label>
          ))}
        </fieldset>
      )}
      {observacoes && (
        <div className="flex flex-col gap-1">
          <label htmlFor="obs" className="font-bold">{t.observacao}</label>
          <textarea id="obs" value={obs} onChange={(e) => setObs(e.target.value)} maxLength={140} rows={2}
            placeholder={t.exemploObs} className="rounded-controle bg-superficie p-3 outline-none focus:ring-2 focus:ring-destaque" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <Contador valor={qtd} onMudar={setQtd} minimo={1} rotuloMenos={t.diminuir(t.quantidade)} rotuloMais={t.aumentar(t.quantidade)} />
        <button type="button" onClick={() => onAdicionar(item)}
          className="flex h-14 flex-1 items-center justify-between rounded-[18px] bg-destaque px-5 font-bold text-sobre-destaque">
          <span>{t.adicionar}</span><span>{formatarMoeda(subtotalItem(item))}</span>
        </button>
      </div>
    </div>
  );
}
