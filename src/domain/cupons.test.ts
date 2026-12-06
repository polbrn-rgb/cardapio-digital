import { describe, expect, it } from "vitest";
import { fecharCaixa } from "./caixa";
import { resumirConta } from "./conta";
import { textoDoCupom } from "./cupom";
import { cupomComanda, cupomConferencia, cupomFechamento, dataHora } from "./cupons";
import type { ItemConta } from "./tipos";

const quando = "2026-12-06T23:31:00Z"; // 20:31 em Brasília
const texto = (linhas: Parameters<typeof textoDoCupom>[0]) => textoDoCupom(linhas, 32).join("\n");

it("data e hora no fuso do Brasil", () => {
  expect(dataHora(quando)).toBe("06/12/2026 20:31");
});

describe("cupomComanda", () => {
  it("mostra mesa, cliente, itens, opções e observação", () => {
    const t = texto(cupomComanda({
      mesa: 12, cliente: "Ana", criadoEm: quando,
      itens: [{ nome: "Suco", qtd: 2, adicionais: [{ nome: "Laranja", sabor: true }, { nome: "Gelo" }], obs: "sem açúcar" }],
    }));
    expect(t).toContain("MESA 12");
    expect(t).toContain("Ana - 06/12/2026 20:31");
    expect(t).toContain("2x Suco");
    expect(t).toContain("   Sabor: Laranja");
    expect(t).toContain("   + Gelo");
    expect(t).toContain("   OBS: sem acucar");
  });
});

const item = (guestId: string, nomeCliente: string, nome: string, precoCentavos: number): ItemConta =>
  ({ guestId, nomeCliente, produtoId: nome, nome, precoCentavos, qtd: 1, adicionais: [] });

describe("cupomConferencia", () => {
  const resumo = resumirConta([item("a", "Ana", "Suco de laranja", 1190), item("b", "Bruno", "Limonada suíça", 1290)], 10);
  const base = { restaurante: "Bistrô", mesa: 4, quando, taxaServico: 10, resumo };

  it("lista por pessoa, serviço e total, e avisa que não é fiscal", () => {
    const t = texto(cupomConferencia({ ...base, pagamentos: [] }));
    expect(t).toContain("ANA");
    expect(t).toMatch(/1x Suco de laranja\s+R\$ 11,90/);
    expect(t).toMatch(/Total Bruno\s+R\$ 14,19/);
    expect(t).toMatch(/Servico \(10%\)\s+R\$ 2,48/);
    expect(t).toContain("TOTAL R$ 27,28");
    expect(t).toContain("NAO E DOCUMENTO FISCAL");
    expect(t).not.toContain("FALTA PAGAR");
  });

  it("mostra pagamentos, troco e quanto falta", () => {
    const t = texto(cupomConferencia({ ...base, pagamentos: [{ forma: "dinheiro", valor: 1000, troco: 1000 }] }));
    expect(t).toMatch(/Dinheiro\s+R\$ 20,00/);
    expect(t).toMatch(/Troco\s+R\$ 10,00/);
    expect(t).toMatch(/FALTA PAGAR\s+R\$ 17,28/);
  });

  it("diz PAGO quando quitou", () => {
    expect(texto(cupomConferencia({ ...base, pagamentos: [{ forma: "pix", valor: 2728, troco: 0 }] }))).toMatch(/PAGO\s+R\$ 0,00/);
  });
});

it("cupomFechamento mostra formas, total, mesas e ticket médio", () => {
  const t = texto(cupomFechamento("Bistrô", "2026-12-06", fecharCaixa([{ tabId: "a", forma: "pix", valor: 3000 }])));
  expect(t).toContain("06/12/2026");
  expect(t).toMatch(/Pix\s+R\$ 30,00/);
  expect(t).toMatch(/Mesas atendidas\s+1/);
  expect(t).toMatch(/Ticket medio\s+R\$ 30,00/);
});
