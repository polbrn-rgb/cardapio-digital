import { beforeEach, expect, it } from "vitest";
import { CONFIG_PADRAO, lerConfig, salvarConfig } from "./config";

beforeEach(() => localStorage.clear());

it("sem nada salvo, usa o navegador e 80 mm", () => {
  expect(lerConfig("cozinha")).toEqual(CONFIG_PADRAO);
});

it("guarda cozinha e caixa separados", () => {
  salvarConfig("cozinha", { conexao: "serial", largura: 58, automatico: true, gaveta: false });
  expect(lerConfig("cozinha")).toEqual({ conexao: "serial", largura: 58, automatico: true, gaveta: false });
  expect(lerConfig("caixa")).toEqual(CONFIG_PADRAO);
});

it("ignora valores estragados", () => {
  localStorage.setItem("impressora:caixa", '{"conexao":"fax","largura":99}');
  expect(lerConfig("caixa")).toEqual(CONFIG_PADRAO);
  localStorage.setItem("impressora:caixa", "não é json");
  expect(lerConfig("caixa")).toEqual(CONFIG_PADRAO);
});
