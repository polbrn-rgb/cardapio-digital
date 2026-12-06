import { expect, it } from "vitest";
import { mensagemDoErro } from "./erro-banco";

it("função que falta no banco vira aviso de migração pendente", () => {
  const m = mensagemDoErro({ code: "PGRST202", message: "Could not find the function public.pagamentos_do_dia(p_dia, p_slug) in the schema cache" });
  expect(m).toMatch(/Aplique as migrações/);
});

it("as mensagens das regras do banco passam como estão", () => {
  expect(mensagemDoErro({ code: "P0001", message: "O valor passa do que falta pagar." })).toBe("O valor passa do que falta pagar.");
});
