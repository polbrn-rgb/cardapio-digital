import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { pagamentosDeHoje, verCaixaDaMesa } from "@/app/r/[slug]/acoes-equipe";
import { PainelCaixa } from "./painel-caixa";

vi.mock("@/app/equipe/acoes", () => ({ sairDaEquipe: vi.fn() }));
vi.mock("@/app/r/[slug]/acoes-equipe", () => ({
  listarMesas: vi.fn().mockResolvedValue({ ok: true, dados: [] }),
  pagamentosDeHoje: vi.fn(),
  verCaixaDaMesa: vi.fn(), registrarPagamento: vi.fn(), fecharMesa: vi.fn(),
}));
vi.mock("../cozinha/use-ao-vivo", () => ({ useAoVivo: () => {} }));

const hoje = vi.mocked(pagamentosDeHoje);
beforeEach(() => hoje.mockReset());
afterEach(() => vi.unstubAllGlobals());

const mesa = { tabId: "t1", mesa: 12, confirmada: true, abertaEm: "2026-12-06T20:00:00Z", pessoas: 1, subtotalCentavos: 1190, pediuConta: false };
const caixa = { conta: { confirmada: true, meuGuestId: "", taxaServico: 10, itens: [
  { guestId: "a", nomeCliente: "Ana", produtoId: "1", nome: "Suco", precoCentavos: 1190, qtd: 1, adicionais: [], status: "realizado" as const }] }, pagamentos: [] };
const telaGrande = (grande: boolean) => vi.stubGlobal("matchMedia", () => ({ matches: grande, addEventListener: () => {}, removeEventListener: () => {} }));

it("Fechamento abre na hora, mostra o erro do servidor e tenta de novo", async () => {
  let responder!: (r: Awaited<ReturnType<typeof pagamentosDeHoje>>) => void;
  hoje.mockReturnValueOnce(new Promise((r) => (responder = r)));
  render(<PainelCaixa slug="demo" restaurante="Bistrô" inicial={[]} />);
  await userEvent.click(screen.getByRole("button", { name: "Fechamento" }));
  const gaveta = screen.getByRole("dialog", { name: "Fechamento de hoje" });
  expect(within(gaveta).getByLabelText("Carregando fechamento")).toBeInTheDocument();

  responder({ ok: false, erro: "O banco de dados ainda não tem esta função." });
  expect(await within(gaveta).findByRole("alert")).toHaveTextContent("ainda não tem esta função");

  hoje.mockResolvedValueOnce({ ok: true, dados: { dia: "2026-12-06", pagamentos: [
    { tabId: "a", forma: "pix", valor: 3000 }, { tabId: "b", forma: "dinheiro", valor: 1000 },
  ] } });
  await userEvent.click(within(gaveta).getByRole("button", { name: "Tentar de novo" }));
  expect(await within(gaveta).findByTestId("total-dia")).toHaveTextContent("40,00");
  expect(gaveta).toHaveTextContent(/Mesas atendidas\s*2/);
  expect(gaveta).toHaveTextContent(/Ticket médio\s*R\$\s20,00/);
});

it("a gaveta fecha pelo × e a tela volta a responder", async () => {
  render(<PainelCaixa slug="demo" restaurante="Bistrô" inicial={[]} />);
  await userEvent.click(screen.getByRole("button", { name: "Impressora" }));
  await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("main")).not.toHaveAttribute("inert");
});

it("computador: a conta abre no painel ao lado da lista, sem gaveta nem bloquear a lista", async () => {
  telaGrande(true);
  vi.mocked(verCaixaDaMesa).mockResolvedValue({ ok: true, dados: caixa });
  render(<PainelCaixa slug="demo" restaurante="Bistrô" inicial={[mesa]} />);
  const painel = screen.getByRole("complementary", { name: "Detalhes" });
  expect(painel).toHaveTextContent("Escolha uma mesa");
  await userEvent.click(screen.getByRole("button", { name: /^Mesa 12/ }));
  expect(await within(painel).findByRole("form", { name: "Receber pagamento" })).toBeVisible();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("button", { name: /^Mesa 12/ })).toHaveAttribute("aria-current", "true");
  expect(screen.getByRole("main")).not.toHaveAttribute("inert");
  await userEvent.click(within(painel).getByRole("button", { name: "Fechar" }));
  expect(painel).toHaveTextContent("Escolha uma mesa");
});

it("celular: a conta abre numa gaveta e não existe o painel lateral", async () => {
  telaGrande(false);
  vi.mocked(verCaixaDaMesa).mockResolvedValue({ ok: true, dados: caixa });
  render(<PainelCaixa slug="demo" restaurante="Bistrô" inicial={[mesa]} />);
  expect(screen.queryByRole("complementary")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: /^Mesa 12/ }));
  expect(await screen.findByRole("dialog", { name: "Mesa 12" })).toBeVisible();
});
