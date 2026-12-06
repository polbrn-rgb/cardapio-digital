import { beforeEach, describe, expect, it } from "vitest";
import { criarMemoria } from "./memoria";

let m: ReturnType<typeof criarMemoria>;
beforeEach(() => { m = criarMemoria(); });

describe("painel do dono em memória (mesmas regras do banco)", () => {
  it("lista o demo com o admin e a mensalidade", async () => {
    expect(await m.plataforma.souDono()).toBe(true);
    expect(await m.plataforma.restaurantes()).toEqual([
      { slug: "demo", nome: "Seu Restaurante", adminEmail: "equipe@demo.local", assinatura: { pagoAte: null, bloqueado: false } },
    ]);
  });

  it("cria restaurante com admin e recusa endereço repetido", async () => {
    await m.plataforma.criarRestaurante({ slug: "bar-do-ze", nome: " Bar do Zé ", pagoAte: "2027-01-10" }, { id: "u-ze", email: "ze@x.com" });
    expect((await m.plataforma.restaurantes()).find((r) => r.slug === "bar-do-ze"))
      .toEqual({ slug: "bar-do-ze", nome: "Bar do Zé", adminEmail: "ze@x.com", assinatura: { pagoAte: "2027-01-10", bloqueado: false } });
    await expect(m.plataforma.criarRestaurante({ slug: "demo", nome: "X", pagoAte: null }, { id: "u", email: "a@b.com" }))
      .rejects.toThrow("Esse endereço já está em uso.");
    await expect(m.plataforma.criarRestaurante({ slug: "novo", nome: " ", pagoAte: null }, { id: "u", email: "a@b.com" }))
      .rejects.toThrow("Nome inválido.");
  });

  it("bloquear o demo tira o cardápio do ar e aparece para a equipe", async () => {
    await m.plataforma.atualizarAssinatura("demo", { pagoAte: "2027-01-10", bloqueado: true });
    expect((await m.cliente.carregarCardapio("demo", 1))?.restaurante.assinatura).toEqual({ pagoAte: "2027-01-10", bloqueado: true });
    expect((await m.equipe.meusRestaurantes())[0].assinatura.bloqueado).toBe(true);
    await expect(m.plataforma.atualizarAssinatura("nao-existe", { pagoAte: null, bloqueado: false })).rejects.toThrow("Restaurante não encontrado.");
  });
});
