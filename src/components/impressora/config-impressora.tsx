"use client";

import { useState, type ReactNode } from "react";
import type { LinhaCupom } from "@/domain/cupom";
import { conectar, conexoesDisponiveis, type ConfigImpressora, type Conexao, type Uso } from "@/lib/impressora";

const NOME_CONEXAO: Record<Conexao, { titulo: string; dica: string }> = {
  navegador: { titulo: "Janela de impressão", dica: "Qualquer impressora instalada no computador. Abre a janela do navegador a cada cupom." },
  serial: { titulo: "Cabo USB (porta serial)", dica: "Direto, sem janela. Para impressoras que aparecem como porta COM (Elgin, Bematech, Daruma e outras)." },
  usb: { titulo: "Cabo USB (direto)", dica: "Direto, sem janela. No Windows a impressora precisa estar sem o driver dela (use a porta serial ou a janela de impressão)." },
  bluetooth: { titulo: "Bluetooth", dica: "Impressoras portáteis Bluetooth (BLE), pelo Chrome no Android ou no computador." },
};

const TESTE: LinhaCupom[] = [
  { tipo: "titulo", texto: "Zero Espera" }, { tipo: "centro", texto: "Teste de impressão" }, { tipo: "separador" },
  { tipo: "valor", rotulo: "Acentos: ação, pão, café", valor: "R$ 10,00" }, { tipo: "separador" },
];

function Opcao({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick}
      className={`flex min-h-12 w-full touch-manipulation flex-col justify-center rounded-controle px-4 py-2 text-left transition-transform active:scale-[0.98] ${ativo ? "bg-escuro text-sobre-escuro" : "bg-superficie"}`}>
      {children}
    </button>
  );
}

function Marcar({ marcado, onMudar, children }: { marcado: boolean; onMudar: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-12 items-center gap-3 rounded-controle bg-superficie px-4 text-sm font-semibold">
      <input type="checkbox" checked={marcado} onChange={(e) => onMudar(e.target.checked)} className="size-5 accent-destaque" />
      {children}
    </label>
  );
}

interface Props {
  uso: Uso;
  config: ConfigImpressora;
  onMudar: (c: ConfigImpressora) => void;
  onImprimir: (linhas: LinhaCupom[]) => Promise<string | null>;
}

/** Escolha da impressora deste aparelho: largura do papel, como conectar e impressão automática. */
export function ConfigImpressora({ uso, config, onMudar, onImprimir }: Props) {
  const [situacao, setSituacao] = useState<string | null>(null);
  const [testando, setTestando] = useState(false);
  const direta = config.conexao !== "navegador";
  const mudar = (parte: Partial<ConfigImpressora>) => onMudar({ ...config, ...parte });

  async function conectarAgora() {
    if (config.conexao === "navegador") return;
    try {
      const i = await conectar(config.conexao, true);
      setSituacao(i ? `Conectada: ${i.nome}` : "Nenhuma impressora escolhida.");
    } catch (e) {
      setSituacao(e instanceof Error && e.name !== "NotFoundError" ? e.message : "Nenhuma impressora escolhida.");
    }
  }

  async function testar() {
    setTestando(true);
    setSituacao((await onImprimir(TESTE)) ?? "Teste enviado.");
    setTestando(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-bold">Largura do papel</legend>
        <div className="grid grid-cols-2 gap-2">
          {([58, 80] as const).map((l) => <Opcao key={l} ativo={config.largura === l} onClick={() => mudar({ largura: l })}><span className="font-bold">{l} mm</span></Opcao>)}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-bold">Como imprimir</legend>
        {(["navegador", ...conexoesDisponiveis()] as Conexao[]).map((c) => (
          <div key={c} className="flex flex-col gap-2">
            <Opcao ativo={config.conexao === c} onClick={() => { setSituacao(null); mudar({ conexao: c }); }}>
              <span className="font-bold">{NOME_CONEXAO[c].titulo}</span>
              <span className="text-sm opacity-80">{NOME_CONEXAO[c].dica}</span>
            </Opcao>
            {c !== "navegador" && config.conexao === c && (
              <button type="button" onClick={conectarAgora} className="h-12 touch-manipulation rounded-controle bg-destaque font-bold text-sobre-destaque">Conectar impressora</button>
            )}
          </div>
        ))}
      </fieldset>
      <Marcar marcado={config.automatico} onMudar={(v) => mudar({ automatico: v })}>
        {uso === "cozinha" ? "Imprimir sozinho cada pedido confirmado" : "Imprimir a conta ao fechar a mesa"}
      </Marcar>
      {uso === "caixa" && direta && (
        <Marcar marcado={config.gaveta} onMudar={(v) => mudar({ gaveta: v })}>Abrir a gaveta ao receber em dinheiro</Marcar>
      )}
      <button type="button" disabled={testando} onClick={testar}
        className="h-12 touch-manipulation rounded-controle bg-escuro font-bold text-sobre-escuro disabled:opacity-60">
        {testando ? "Imprimindo…" : "Imprimir teste"}
      </button>
      {/* a mensagem fica no fim, para não empurrar os botões de lugar depois do toque */}
      <p role="status" className="min-h-5 text-sm font-semibold">{situacao}</p>
    </div>
  );
}
