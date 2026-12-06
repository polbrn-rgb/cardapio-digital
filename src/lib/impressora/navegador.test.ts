import { expect, it } from "vitest";
import { htmlDoCupom } from "./navegador";

it("monta a página no tamanho do papel, com o texto do cupom e sem HTML injetado", () => {
  const html = htmlDoCupom([{ tipo: "titulo", texto: "Mesa 4" }, { tipo: "texto", texto: "<script>x</script>" }], 58);
  expect(html).toContain("size: 58mm auto");
  expect(html).toContain("width: 32ch");
  expect(html).toMatch(/<b style="[^"]*font-weight:700[^"]*">\s+Mesa 4<\/b>/);
  expect(html).toContain("&lt;script&gt;");
  expect(html).not.toContain("<script>");
});
