"use client";

import { Fragment, useState } from "react";
import { faltaEscolher, separarAdicionais, type GrupoEscolha } from "@/domain/combo";
import { subtotalItem } from "@/domain/item";
import { faltaSabor, saboresDe } from "@/domain/sabores";
import { adicionaisDoItem, faltaSaborCombo, produtoLigado } from "@/domain/sabores-combo";
import { formatarMoeda } from "@/domain/moeda";
import { useTextos } from "@/i18n";
import type { Adicional, ItemCarrinho, Produto } from "@/domain/tipos";
import { Contador } from "../ui/contador";
import { EscolhaSabores } from "./escolha-sabores";

interface Props {
  produto: Produto;
  onAdicionar: (item: ItemCarrinho) => void;
  observacoes?: boolean;
  /** Produtos do cardápio: a opção do combo que cita um produto com sabores pede o sabor dele. */
  produtos?: Produto[];
}

const opcao = "flex min-h-12 items-center gap-3 rounded-controle bg-superficie px-4";
const preco = (a: Adicional) => (a.precoCentavos ? <span className="text-sm text-texto-suave">+ {formatarMoeda(a.precoCentavos)}</span> : null);

/** Grupo do combo: escolha obrigatória de exatamente 1 opção. */
function Grupo({ grupo, escolhido, onEscolher }: { grupo: GrupoEscolha; escolhido?: string; onEscolher: (id: string) => void }) {
  const t = useTextos();
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 flex w-full justify-between font-bold">{grupo.nome}<span className="text-sm font-semibold text-texto-suave">{t.escolhaUm}</span></legend>
      {grupo.opcoes.map((a) => (
        <label key={a.id} className={opcao}>
          <input type="radio" name={`grupo-${grupo.nome}`} checked={escolhido === a.id} onChange={() => onEscolher(a.id)} className="size-5 accent-destaque" />
          <span className="flex-1">{a.nome}</span>{preco(a)}
        </label>
      ))}
    </fieldset>
  );
}

/** Sabores do produto ligado à opção escolhida do combo, logo abaixo do grupo. */
function SaboresLigados({ produto, escolhidos, onMudar }: { produto: Produto; escolhidos: string[]; onMudar: (ids: string[]) => void }) {
  const t = useTextos();
  const sabores = saboresDe(produto.adicionais);
  return (
    <div className="-mt-3 border-l-2 border-destaque pl-3">
      <EscolhaSabores titulo={`${t.sabor} · ${produto.nome}`} nome={`sabor-${produto.id}`} sabores={sabores} maximo={produto.maxSabores ?? 1}
        escolhidos={escolhidos.filter((id) => sabores.some((s) => s.id === id))} onMudar={onMudar} />
    </div>
  );
}

/** Conteúdo da gaveta de um produto: escolhas do combo (com sabores), adicionais, observação e quantidade. */
export function FolhaProduto({ produto, onAdicionar, observacoes = true, produtos = [] }: Props) {
  const t = useTextos();
  const [qtd, setQtd] = useState(1);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [escolhas, setEscolhas] = useState<Record<string, string>>({});
  const [sabores, setSabores] = useState<string[]>([]);
  const [saboresCombo, setSaboresCombo] = useState<string[]>([]);
  const [obs, setObs] = useState("");
  const todos = produto.adicionais ?? [];
  const { grupos, extras } = separarAdicionais(todos);
  const ids = [...sabores, ...Object.values(escolhas), ...marcados, ...saboresCombo];
  const faltam = [...(faltaSabor(produto, ids) ? [t.sabor] : []), ...faltaEscolher(todos, ids),
    ...faltaSaborCombo(produto, ids, produtos).map((nome) => `${t.sabor} · ${nome}`)];
  const item: ItemCarrinho = {
    produtoId: produto.id, nome: produto.nome, precoCentavos: produto.precoCentavos, qtd, adicionais: adicionaisDoItem(produto, ids, produtos),
    ...(obs.trim() && { obs: obs.trim() }),
  };
  const alternar = (id: string) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  return (
    <div className="flex flex-col gap-5">
      {produto.descricao && <p className="text-texto-suave">{produto.descricao}</p>}
      {!!saboresDe(todos).length && (
        <EscolhaSabores sabores={saboresDe(todos)} maximo={produto.maxSabores ?? 1} escolhidos={sabores} onMudar={setSabores} />
      )}
      {grupos.map((g) => {
        const ligado = escolhas[g.nome] ? produtoLigado(produto, escolhas[g.nome], produtos) : undefined;
        const trocar = (novos: string[]) => setSaboresCombo((s) => [...s.filter((id) => !ligado?.adicionais?.some((a) => a.id === id)), ...novos]);
        return (
          <Fragment key={g.nome}>
            <Grupo grupo={g} escolhido={escolhas[g.nome]} onEscolher={(id) => setEscolhas((e) => ({ ...e, [g.nome]: id }))} />
            {ligado && <SaboresLigados produto={ligado} escolhidos={saboresCombo} onMudar={trocar} />}
          </Fragment>
        );
      })}
      {!!extras.length && (
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 font-bold">{t.adicionais}</legend>
          {extras.map((a) => (
            <label key={a.id} className={opcao}>
              <input type="checkbox" checked={marcados.includes(a.id)} onChange={() => alternar(a.id)} className="size-5 accent-destaque" />
              <span className="flex-1">{a.nome}</span>{preco(a)}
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
        <button type="button" disabled={faltam.length > 0} onClick={() => onAdicionar(item)}
          className="flex h-14 flex-1 items-center justify-between gap-2 rounded-[18px] bg-destaque px-5 font-bold text-sobre-destaque disabled:opacity-60">
          {faltam.length ? <span className="truncate">{t.faltaEscolher(faltam.join(", "))}</span>
            : <><span>{t.adicionar}</span><span>{formatarMoeda(subtotalItem(item))}</span></>}
        </button>
      </div>
    </div>
  );
}
