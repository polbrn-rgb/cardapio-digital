import { useEffect, useRef, useState } from "react";
import { categoriaVisivel } from "@/domain/filtro";

/** Distância do topo da tela em que a seção passa a contar como "atual" (abaixo das abas fixas). */
const LINHA_LEITURA = 120;
export const idSecao = (categoriaId: string) => `categoria-${categoriaId}`;

/** Acompanha a rolagem e informa qual categoria está na tela; `ir` rola suavemente até uma categoria. */
export function useCategoriaVisivel(ids: string[]) {
  const [ativa, setAtiva] = useState(ids[0] ?? "");
  const travada = useRef(false);
  const chave = ids.join("|");

  useEffect(() => {
    const lista = chave ? chave.split("|") : [];
    let quadro = 0;
    const atualizar = () => {
      quadro = 0;
      if (travada.current) return;
      const topos = lista.flatMap((id) => {
        const el = document.getElementById(idSecao(id));
        return el ? [{ id, topo: el.getBoundingClientRect().top }] : [];
      });
      const chegouAoFim = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setAtiva(chegouAoFim && topos.length ? topos[topos.length - 1].id : categoriaVisivel(topos, LINHA_LEITURA));
    };
    const aoRolar = () => { quadro ||= requestAnimationFrame(atualizar); };
    atualizar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, [chave]);

  function ir(id: string) {
    setAtiva(id);
    const reduzir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    travada.current = true; // evita a aba "pular" enquanto a rolagem anima
    document.getElementById(idSecao(id))?.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
    setTimeout(() => { travada.current = false; }, reduzir ? 0 : 700);
  }

  return { ativa, ir };
}
