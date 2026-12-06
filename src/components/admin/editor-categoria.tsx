"use client";

import { useState } from "react";
import type { Categoria } from "@/domain/tipos";
import { BotaoConfirmar } from "../ui/botao-confirmar";
import { botaoPrincipal, campo, rotulo } from "./estilo";

interface Props {
  categoria?: Categoria;
  onSalvar: (nome: string) => void;
  onExcluir?: () => void;
}

export function EditorCategoria({ categoria, onSalvar, onExcluir }: Props) {
  const [nome, setNome] = useState(categoria?.nome ?? "");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSalvar(nome); }} className="flex flex-col gap-4 pb-2">
      <label className={rotulo}>Nome da categoria
        <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} placeholder="Ex.: Bebidas" className={campo} />
      </label>
      <button type="submit" disabled={!nome.trim()} className={botaoPrincipal}>Salvar categoria</button>
      {onExcluir && (
        <BotaoConfirmar rotulo="Excluir categoria" confirmar="Toque de novo para excluir" onConfirmar={onExcluir}
          className="h-11 text-sm font-semibold text-texto-suave" />
      )}
    </form>
  );
}
