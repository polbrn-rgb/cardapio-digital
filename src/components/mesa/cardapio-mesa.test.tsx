import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { CardapioMesa } from "./cardapio-mesa";

const cardapio = (tema: Cardapio["restaurante"]["tema"]): Cardapio => ({
  restaurante: { slug: "demo", nome: "Casa", observacoes: true, tema, idiomas: ["pt"], assinatura: { pagoAte: null, bloqueado: false } },
  mesa: 3,
  status: [],
  categorias: [{ id: "c1", nome: "Pratos" }],
  produtos: [{ id: "p1", categoriaId: "c1", nome: "Risoto", descricao: "Cogumelos frescos", precoCentavos: 5800, ativo: true }],
});
const acoes = { onAbrirProduto: vi.fn(), onAdicionarRapido: vi.fn() };

describe("CardapioMesa em cada layout", () => {
  it("Fresco: manchete padrão e descrição curta no cartão", () => {
    render(<CardapioMesa cardapio={cardapio("fresco")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Peça diretoda sua mesa.");
    expect(screen.getByText("Cogumelos frescos")).toBeInTheDocument();
  });

  it("Bistrô: cumprimenta o cliente pelo nome e mostra a descrição", () => {
    render(<CardapioMesa cardapio={cardapio("bistro")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Olá, Ana.O que vai ser hoje?");
    expect(screen.getByText("Cogumelos frescos")).toBeInTheDocument();
  });

  it("Cartões: o nome do cliente entra na segunda linha da manchete", () => {
    render(<CardapioMesa cardapio={cardapio("cartoes")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hoje tem,Ana!");
  });

  it("Noite: carta da noite com descrição", () => {
    render(<CardapioMesa cardapio={cardapio("noite")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Carta danoite");
    expect(screen.getByText("Cogumelos frescos")).toBeInTheDocument();
  });
});

describe("CardapioMesa nos layouts novos", () => {
  it.each(["compacto", "cartoes"] as const)("%s: mostra produto, preço e botão de adicionar", (tema) => {
    render(<CardapioMesa cardapio={cardapio(tema)} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Cogumelos frescos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Adicionar Risoto/ })).toBeInTheDocument();
  });

  it("títulos das categorias usam a cor da marca", () => {
    render(<CardapioMesa cardapio={cardapio("fresco")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 2, name: "Pratos" }).className).toContain("text-marca-texto");
  });
});

describe("CardapioMesa contínuo", () => {
  const base = cardapio("fresco");
  const duas: Cardapio = {
    ...base,
    categorias: [{ id: "c1", nome: "Pratos" }, { id: "c2", nome: "Bebidas" }],
    produtos: [...base.produtos, { id: "p2", categoriaId: "c2", nome: "Suco", precoCentavos: 900, ativo: true }],
  };

  it("mostra todas as categorias em sequência", () => {
    render(<CardapioMesa cardapio={duas} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { name: "Pratos" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bebidas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Suco" })).toBeInTheDocument();
  });

  it("a aba rola até a categoria e a marca como ativa", async () => {
    const rolar = vi.fn();
    Element.prototype.scrollIntoView = rolar;
    render(<CardapioMesa cardapio={duas} cliente="Ana" {...acoes} />);
    await userEvent.click(screen.getByRole("button", { name: "Bebidas" }));
    expect(rolar).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Bebidas" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("CardapioMesa: observação em todo produto", () => {
  it("o + de um produto sem adicionais abre a folha (onde fica a observação)", async () => {
    const abrir = vi.fn(); const rapido = vi.fn();
    render(<CardapioMesa cardapio={cardapio("fresco")} cliente="Ana" onAbrirProduto={abrir} onAdicionarRapido={rapido} />);
    await userEvent.click(screen.getByRole("button", { name: "Adicionar Risoto" }));
    expect(abrir).toHaveBeenCalledOnce();
    expect(rapido).not.toHaveBeenCalled();
  });

  it("com observações desligadas no admin, o + adiciona direto", async () => {
    const abrir = vi.fn(); const rapido = vi.fn();
    const semObs = { ...cardapio("fresco"), restaurante: { ...cardapio("fresco").restaurante, observacoes: false } };
    render(<CardapioMesa cardapio={semObs} cliente="Ana" onAbrirProduto={abrir} onAdicionarRapido={rapido} />);
    await userEvent.click(screen.getByRole("button", { name: "Adicionar Risoto" }));
    expect(rapido).toHaveBeenCalledOnce();
    expect(abrir).not.toHaveBeenCalled();
  });
});
