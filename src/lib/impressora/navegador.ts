import { textoDoCupom, type LinhaCupom, type Largura, COLUNAS } from "@/domain/cupom";

const escapar = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Página do cupom no tamanho do papel térmico, para imprimir pela caixa de diálogo do navegador. */
export function htmlDoCupom(linhas: LinhaCupom[], largura: Largura): string {
  const corpo = linhas.map((l) => {
    const texto = escapar(textoDoCupom([l], COLUNAS[largura]).join("\n"));
    const destaque = l.tipo === "titulo" ? "font-weight:700;font-size:1.35em" : "negrito" in l && l.negrito ? "font-weight:700" : "";
    return destaque ? `<b style="${destaque}">${texto}</b>` : texto;
  }).join("\n");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Cupom</title><style>
@page { size: ${largura}mm auto; margin: 0 }
html, body { margin: 0; background: #fff; color: #000 }
pre { margin: 0; padding: 2mm ${largura === 58 ? 1 : 3}mm; font: 12px/1.25 "Courier New", monospace; white-space: pre; width: ${COLUNAS[largura]}ch }
b { display: inline-block }
</style></head><body><pre>${corpo}</pre></body></html>`;
}

/**
 * Imprime por um iframe escondido: funciona com qualquer impressora instalada no computador.
 * O iframe só sai da página depois que o print() terminou: tirá-lo durante a impressão
 * (no "afterprint", que o Chrome dispara antes de o print() voltar) trava os toques na tela.
 */
export function imprimirPeloNavegador(linhas: LinhaCupom[], largura: Largura): Promise<void> {
  return new Promise((resolve) => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.tabIndex = -1;
    iframe.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0;pointer-events:none";
    iframe.srcdoc = htmlDoCupom(linhas, largura);
    let terminou = false;
    const terminar = () => {
      if (terminou) return;
      terminou = true;
      setTimeout(() => { iframe.remove(); resolve(); }, 1000);
    };
    iframe.onload = () => {
      const janela = iframe.contentWindow!;
      janela.addEventListener("afterprint", terminar, { once: true });
      janela.print();
      setTimeout(terminar, 60_000); // navegadores que não avisam o fim
    };
    document.body.append(iframe);
  });
}
