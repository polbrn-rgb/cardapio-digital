"use client";

import { useState } from "react";
import { rascunhoDe, validarRascunho } from "@/domain/rascunho-produto";
import type { Categoria, Produto, ProdutoEditado } from "@/domain/tipos";
import { BotaoConfirmar } from "../ui/botao-confirmar";
import { CampoFoto } from "./campo-foto";
import { EditorAdicionais } from "./editor-adicionais";
import { EditorSabores } from "./editor-sabores";
import { botaoPrincipal, campo, rotulo } from "./estilo";

interface Props {
  slug: string;
  produto?: Produto;
  categoriaInicial: string;
  categorias: Categoria[];
  onSalvar: (p: ProdutoEditado) => Promise<boolean>;
  onExcluir?: () => void;
  onErro: (mensagem: string) => void;
}

/** Formulário de produto: foto, nome, preço, categoria, disponibilidade, sabores e adicionais. */
export function EditorProduto({ slug, produto, categoriaInicial, categorias, onSalvar, onExcluir, onErro }: Props) {
  const [r, setR] = useState(() => rascunhoDe(produto, categoriaInicial));
  const [salvando, setSalvando] = useState(false);
  const mudar = (parte: Partial<typeof r>) => setR((atual) => ({ ...atual, ...parte }));
  const precoNosSabores = r.sabores.porSabor && r.sabores.lista.length > 0;

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const v = validarRascunho(r);
    if (!v.ok) return onErro(v.erro);
    setSalvando(true);
    await onSalvar(v.produto);
    setSalvando(false);
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4 pb-2">
      <CampoFoto slug={slug} rotulo="foto" url={r.fotoUrl} onMudar={(fotoUrl) => mudar({ fotoUrl })} onErro={onErro} />
      <label className={rotulo}>Nome
        <input value={r.nome} onChange={(e) => mudar({ nome: e.target.value })} maxLength={80} className={campo} />
      </label>
      <label className={rotulo}>Descrição
        <textarea value={r.descricao} onChange={(e) => mudar({ descricao: e.target.value })} maxLength={300} rows={2}
          className="rounded-controle bg-superficie p-3 font-normal outline-none focus:ring-2 focus:ring-destaque" />
      </label>
      <div className="flex gap-3">
        {precoNosSabores ? <p className="w-32 self-center text-sm text-texto-suave">Preço definido em cada sabor</p> : (
          <label className={`${rotulo} w-32`}>Preço (R$)
            <input value={r.preco} onChange={(e) => mudar({ preco: e.target.value })} inputMode="decimal" placeholder="0,00" className={campo} />
          </label>
        )}
        <label className={`${rotulo} flex-1`}>Categoria
          <select value={r.categoriaId} onChange={(e) => mudar({ categoriaId: e.target.value })} className={campo}>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </label>
      </div>
      <label className="flex min-h-14 items-center gap-3 rounded-controle bg-superficie px-4 py-2 font-semibold">
        <input type="checkbox" checked={r.ativo} onChange={(e) => mudar({ ativo: e.target.checked })} className="size-5 accent-destaque" />
        <span className="flex flex-col">Disponível<span className="text-sm font-normal text-texto-suave">Desmarque quando acabar</span></span>
      </label>
      <EditorSabores sabores={r.sabores} precoProduto={r.preco} onMudar={(sabores) => mudar({ sabores })} />
      <EditorAdicionais linhas={r.adicionais} onMudar={(adicionais) => mudar({ adicionais })} />
      <button type="submit" disabled={salvando} className={botaoPrincipal}>{salvando ? "Salvando…" : "Salvar produto"}</button>
      {onExcluir && (
        <BotaoConfirmar rotulo="Excluir produto" confirmar="Toque de novo para excluir" onConfirmar={onExcluir}
          className="h-11 text-sm font-semibold text-texto-suave" />
      )}
    </form>
  );
}
