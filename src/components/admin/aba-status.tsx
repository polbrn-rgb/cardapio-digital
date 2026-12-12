"use client";

import { useState } from "react";
import { LEGENDA_MAX, STATUS_MAX, expiraEm, podePostar } from "@/domain/status";
import { postarStatus, removerStatus } from "@/app/r/[slug]/admin/acoes";
import { BotaoConfirmar } from "../ui/botao-confirmar";
import { CampoFoto } from "./campo-foto";
import { botaoPrincipal, campo, cartao, rotulo } from "./estilo";
import type { PropsAba } from "./tipos";

/** Status do restaurante: fotos que o cliente vê ao tocar na logo do cardápio (24 h no ar, até 5). */
export function AbaStatus({ slug, dados, aplicar, avisar }: PropsAba) {
  const [fotoUrl, setFotoUrl] = useState<string>();
  const [legenda, setLegenda] = useState("");
  const [postando, setPostando] = useState(false);
  const agora = new Date();

  async function postar(e: React.FormEvent) {
    e.preventDefault();
    if (!fotoUrl) return;
    setPostando(true);
    const ok = await aplicar(postarStatus(slug, { fotoUrl, legenda: legenda.trim() || undefined }), "Foto postada no status.");
    setPostando(false);
    if (ok) { setFotoUrl(undefined); setLegenda(""); }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-extrabold">Status</h2>
        <p className="text-sm text-texto-suave">
          O cliente vê estas fotos ao tocar na logo do restaurante, no alto do cardápio. Cada foto sai do ar sozinha depois de 24 horas. Até {STATUS_MAX} fotos.
        </p>
      </div>
      {dados.status.length > 0 && (
        <ul aria-label="Fotos no ar" className="flex flex-col gap-3">
          {dados.status.map((s) => (
            <li key={s.id} className={`${cartao} flex items-center gap-3`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- foto já comprimida */}
              <img src={s.fotoUrl} alt="" className="size-16 shrink-0 rounded-controle object-cover" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className={`truncate font-semibold ${s.legenda ? "" : "text-texto-suave"}`}>{s.legenda ?? "Sem legenda"}</span>
                <span className="text-sm text-texto-suave">{expiraEm(s.criadoEm, agora)}</span>
              </div>
              <BotaoConfirmar rotulo="Remover" confirmar="Toque de novo para remover" className="h-11 max-w-28 px-2 text-sm font-semibold text-texto-suave"
                onConfirmar={() => aplicar(removerStatus(slug, s.id), "Foto removida do status.")} />
            </li>
          ))}
        </ul>
      )}
      {podePostar(dados.status) ? (
        <form onSubmit={postar} aria-label="Nova foto no status" className="flex flex-col gap-4">
          <h3 className="font-extrabold">Nova foto</h3>
          <CampoFoto slug={slug} rotulo="foto" url={fotoUrl} onMudar={setFotoUrl} onErro={avisar} />
          <div className="flex flex-col gap-1">
            <label className={rotulo}>Legenda (opcional)
              <input value={legenda} onChange={(e) => setLegenda(e.target.value)} maxLength={LEGENDA_MAX} className={campo}
                placeholder="Ex.: Hoje tem música ao vivo!" />
            </label>
            <span className="self-end text-xs text-texto-suave">{legenda.length}/{LEGENDA_MAX}</span>
          </div>
          <button type="submit" disabled={!fotoUrl || postando} className={botaoPrincipal}>{postando ? "Postando…" : "Postar no status"}</button>
        </form>
      ) : (
        <p className="rounded-controle bg-superficie p-4 text-sm font-semibold">
          O status está cheio ({STATUS_MAX} fotos). Remova uma para postar outra.
        </p>
      )}
    </div>
  );
}
