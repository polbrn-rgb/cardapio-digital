"use client";

import { useCallback, useState } from "react";
import { formatarMoeda } from "@/domain/moeda";
import type { Categoria, Produto } from "@/domain/tipos";
import { excluirCategoria, excluirProduto, salvarCategoria, salvarProduto } from "@/app/r/[slug]/admin/acoes";
import { IconePrato } from "../icones";
import { Folha } from "../ui/folha";
import { EditorCategoria } from "./editor-categoria";
import { EditorProduto } from "./editor-produto";
import { botaoSecundario } from "./estilo";
import type { PropsAba } from "./tipos";

type Aberta = { tipo: "produto"; produto?: Produto; categoriaId: string } | { tipo: "categoria"; categoria?: Categoria } | null;

function LinhaProduto({ produto, onAbrir }: { produto: Produto; onAbrir: () => void }) {
  return (
    <button type="button" onClick={onAbrir}
      className="flex min-h-16 w-full items-center gap-3 py-2 text-left transition-colors active:bg-superficie">
      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-controle bg-superficie text-placeholder">
        {/* eslint-disable-next-line @next/next/no-img-element -- miniatura de foto já comprimida */}
        {produto.fotoUrl ? <img src={produto.fotoUrl} alt="" className="size-full object-cover" /> : <IconePrato width={20} height={20} />}
      </span>
      <span className="min-w-0 flex-1 truncate font-semibold"><span className="sr-only">Editar </span>{produto.nome}</span>
      {!produto.ativo && <span className="rounded-full bg-superficie px-2 py-1 text-xs font-bold text-texto-suave">Esgotado</span>}
      <span className="font-bold tabular-nums">{formatarMoeda(produto.precoCentavos)}</span>
    </button>
  );
}

export function AbaCardapio({ slug, dados, aplicar, avisar }: PropsAba) {
  const [aberta, setAberta] = useState<Aberta>(null);
  const fechar = useCallback(() => setAberta(null), []);
  async function concluir(acao: Parameters<typeof aplicar>[0], mensagem: string) {
    const ok = await aplicar(acao, mensagem);
    if (ok) fechar();
    return ok;
  }
  const titulo = aberta?.tipo === "produto" ? (aberta.produto ? "Editar produto" : "Novo produto")
    : aberta?.categoria ? "Editar categoria" : "Nova categoria";

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2 lg:items-start">
      {dados.categorias.map((c) => (
        <section key={c.id} aria-label={c.nome} className="flex flex-col">
          <header className="flex items-center gap-2">
            <h2 className="flex-1 text-lg font-extrabold">{c.nome}</h2>
            <button type="button" onClick={() => setAberta({ tipo: "categoria", categoria: c })} className={botaoSecundario}>Editar</button>
          </header>
          <div className="divide-y divide-superficie">
            {dados.produtos.filter((p) => p.categoriaId === c.id).map((p) => (
              <LinhaProduto key={p.id} produto={p} onAbrir={() => setAberta({ tipo: "produto", produto: p, categoriaId: c.id })} />
            ))}
          </div>
          <button type="button" onClick={() => setAberta({ tipo: "produto", categoriaId: c.id })}
            className="h-11 self-start text-sm font-bold text-destaque">+ Produto em {c.nome}</button>
        </section>
      ))}
      <button type="button" onClick={() => setAberta({ tipo: "categoria" })} className={`${botaoSecundario} h-12 lg:col-span-2`}>+ Nova categoria</button>

      <Folha aberta={aberta !== null} titulo={titulo} onFechar={fechar}>
        {aberta?.tipo === "produto" && (
          <EditorProduto slug={slug} produto={aberta.produto} categoriaInicial={aberta.categoriaId} categorias={dados.categorias}
            onErro={avisar} onSalvar={(p) => concluir(salvarProduto(slug, p), "Produto salvo.")}
            onExcluir={aberta.produto && (() => concluir(excluirProduto(slug, aberta.produto!.id), "Produto excluído."))} />
        )}
        {aberta?.tipo === "categoria" && (
          <EditorCategoria categoria={aberta.categoria}
            onSalvar={(nome) => concluir(salvarCategoria(slug, aberta.categoria?.id ?? null, nome), "Categoria salva.")}
            onExcluir={aberta.categoria && (() => concluir(excluirCategoria(slug, aberta.categoria!.id), "Categoria excluída."))} />
        )}
      </Folha>
    </div>
  );
}
