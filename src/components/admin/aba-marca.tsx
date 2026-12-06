"use client";

import { useState } from "react";
import { idiomasValidos, type Idioma } from "@/domain/idioma";
import { NOMES_IDIOMA } from "@/i18n";
import { temaPorId } from "@/themes";
import { varsDaMarca } from "@/themes/tema";
import { salvarMarca } from "@/app/r/[slug]/admin/acoes";
import { CampoFoto } from "./campo-foto";
import { EscolherLayout } from "./escolher-layout";
import { botaoPrincipal, campo, cartao, rotulo } from "./estilo";
import type { PropsAba } from "./tipos";

const alternar = (lista: Idioma[], i: Idioma, ligado: boolean) => idiomasValidos(ligado ? [...lista, i] : lista.filter((x) => x !== i));

const CORES = ["#C2410C", "#B4532A", "#8C2F39", "#1F6F5C", "#5E6B3A", "#1D4ED8", "#6D28D9", "#141414"];

/** Marca do restaurante (nome, logo, cor) e as opções que ligam e desligam. */
export function AbaMarca(props: PropsAba) {
  return (
    <div className="flex flex-col gap-8">
      <EscolherLayout {...props} />
      <FormMarca {...props} />
    </div>
  );
}

function FormMarca({ slug, dados, aplicar, avisar }: PropsAba) {
  const [marca, setMarca] = useState(dados.marca);
  const [taxa, setTaxa] = useState(String(dados.marca.config.taxaServico));
  const tema = temaPorId(dados.marca.tema);
  const cor = marca.corDestaque ?? tema.cores.destaque;
  const mudar = (parte: Partial<typeof marca>) => setMarca((m) => ({ ...m, ...parte }));

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    const taxaServico = Number(taxa.replace(",", "."));
    if (!Number.isFinite(taxaServico) || taxaServico < 0 || taxaServico > 30) return avisar("A taxa de serviço deve ficar entre 0% e 30%.");
    aplicar(salvarMarca(slug, { ...marca, tema: dados.marca.tema, config: { ...marca.config, taxaServico } }), "Marca salva.");
  }

  return (
    <form onSubmit={salvar} aria-label="Marca" className="flex flex-col gap-5">
      <h2 className="text-lg font-extrabold">Marca</h2>
      <div aria-label="Prévia" style={varsDaMarca(tema, cor)} className={`${cartao} flex items-center gap-3`}>
        <span className="flex size-11 items-center justify-center overflow-hidden rounded-controle bg-destaque font-extrabold text-sobre-destaque">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo já comprimida */}
          {marca.logoUrl ? <img src={marca.logoUrl} alt="" className="size-full object-cover" /> : marca.nome.slice(0, 2).toUpperCase()}
        </span>
        <span className="flex-1 font-bold">{marca.nome || "Seu restaurante"}</span>
        <span className="rounded-controle bg-destaque px-3 py-2 text-sm font-bold text-sobre-destaque">Adicionar</span>
      </div>
      <label className={rotulo}>Nome do restaurante
        <input value={marca.nome} onChange={(e) => mudar({ nome: e.target.value })} maxLength={60} className={campo} />
      </label>
      <CampoFoto slug={slug} rotulo="logo" redondo url={marca.logoUrl} onMudar={(logoUrl) => mudar({ logoUrl })} onErro={avisar} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">Cor da marca</legend>
        <div className="flex flex-wrap gap-2">
          {CORES.map((c) => (
            <button key={c} type="button" aria-label={`Cor ${c}`} aria-pressed={c === cor} onClick={() => mudar({ corDestaque: c })}
              className={`size-11 rounded-full ${c === cor ? "ring-2 ring-texto ring-offset-2" : ""}`} style={{ background: c }} />
          ))}
          <label className="relative flex size-11 cursor-pointer items-center justify-center rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)] text-lg font-bold text-white">
            <span aria-hidden="true">+</span>
            <input type="color" aria-label="Outra cor" value={cor} onChange={(e) => mudar({ corDestaque: e.target.value.toUpperCase() })}
              className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </div>
      </fieldset>
      {marca.corDestaque && (
        <button type="button" onClick={() => mudar({ corDestaque: undefined })} className="-mt-3 h-10 self-start text-sm font-semibold text-texto-suave">
          Usar a cor do layout
        </button>
      )}
      <h2 className="pt-2 text-lg font-extrabold">Opções</h2>
      <label className={rotulo}>Taxa de serviço (%)
        <input value={taxa} onChange={(e) => setTaxa(e.target.value)} inputMode="decimal" className={`${campo} w-28`} />
      </label>
      <label className="flex min-h-14 items-center gap-3 rounded-controle bg-superficie px-4 py-2 font-semibold">
        <input type="checkbox" checked={marca.config.observacoes} className="size-5 accent-destaque"
          onChange={(e) => mudar({ config: { ...marca.config, observacoes: e.target.checked } })} />
        <span className="flex flex-col">Observação nos itens<span className="text-sm font-normal text-texto-suave">Ex.: “tirar ou trocar algum item”</span></span>
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">Idiomas do cardápio</legend>
        <p className="text-sm text-texto-suave">O português está sempre ligado. Os botões e avisos mudam de idioma; os nomes dos pratos ficam como você escreveu.</p>
        {(["en", "es"] as const).map((i) => (
          <label key={i} className="flex min-h-12 items-center gap-3 rounded-controle bg-superficie px-4 font-semibold">
            <input type="checkbox" checked={marca.config.idiomas.includes(i)} className="size-5 accent-destaque"
              onChange={(e) => mudar({ config: { ...marca.config, idiomas: alternar(marca.config.idiomas, i, e.target.checked) } })} />
            {NOMES_IDIOMA[i]}
          </label>
        ))}
      </fieldset>
      <button type="submit" className={botaoPrincipal}>Salvar</button>
    </form>
  );
}
