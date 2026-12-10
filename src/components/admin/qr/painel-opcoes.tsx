"use client";

import { useState } from "react";
import { contrasteSuficiente, type OpcoesQr, type TamanhoQr } from "@/domain/qr";
import { campo, cartao, rotulo } from "../estilo";

interface Props {
  opcoes: OpcoesQr;
  temLogo: boolean;
  onMudar: (o: OpcoesQr) => void;
}

const TAMANHOS: { id: TamanhoQr; titulo: string; ajuda: string }[] = [
  { id: "mesa", titulo: "Pequeno", ajuda: "Vários por folha A4" },
  { id: "a6", titulo: "Folha A6", ajuda: "10 × 15 cm, 1 por mesa" },
];

const cor = "h-12 w-full cursor-pointer rounded-controle bg-superficie p-1";

export function PainelOpcoes({ opcoes, temLogo, onMudar }: Props) {
  // O que a pessoa digita/escolhe fica aqui; só vira opção salva quando é válido.
  const [rascunho, setRascunho] = useState(opcoes);
  const legivel = contrasteSuficiente(rascunho.corModulos, rascunho.corFundo);
  const mudar = (parte: Partial<OpcoesQr>) => {
    const novo = { ...rascunho, ...parte };
    setRascunho(novo);
    // Tamanho, logo e texto sempre valem; cores sem contraste ficam só no rascunho (mantém as últimas boas).
    onMudar(contrasteSuficiente(novo.corModulos, novo.corFundo) ? novo : { ...novo, corModulos: opcoes.corModulos, corFundo: opcoes.corFundo });
  };
  return (
    <form className={`${cartao} flex flex-col gap-4 print:hidden`} aria-label="Personalizar QR Code" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">Tamanho</legend>
        <div className="grid grid-cols-2 gap-2">
          {TAMANHOS.map((t) => (
            <button key={t.id} type="button" aria-pressed={opcoes.tamanho === t.id} onClick={() => mudar({ tamanho: t.id })}
              className="flex min-h-14 flex-col items-center justify-center rounded-controle bg-superficie px-2 text-sm aria-pressed:bg-escuro aria-pressed:text-sobre-escuro">
              <span className="font-bold">{t.titulo}</span>
              <span className="text-xs opacity-80">{t.ajuda}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <label className={rotulo}>Cor do QR
          <input type="color" value={rascunho.corModulos} onChange={(e) => mudar({ corModulos: e.target.value })} className={cor} />
        </label>
        <label className={rotulo}>Cor do fundo
          <input type="color" value={rascunho.corFundo} onChange={(e) => mudar({ corFundo: e.target.value })} className={cor} />
        </label>
      </div>
      {!legivel && <p role="alert" className="text-sm font-semibold text-destaque">Contraste baixo: a câmera pode não ler. Use QR escuro sobre fundo claro.</p>}
      <label className={rotulo}>Texto de baixo
        <input value={rascunho.legenda} maxLength={60} onChange={(e) => mudar({ legenda: e.target.value })} className={campo} />
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm font-bold">
        <input type="checkbox" checked={opcoes.logo && temLogo} disabled={!temLogo} onChange={(e) => mudar({ logo: e.target.checked })} className="size-5" />
        <span>Logo no centro{!temLogo && <span className="block text-xs font-normal text-texto-suave">Envie a logo na aba Marca para usar.</span>}</span>
      </label>
    </form>
  );
}
