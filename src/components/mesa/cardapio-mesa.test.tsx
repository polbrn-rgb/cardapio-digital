import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Cardapio } from "@/lib/repositorio/tipos";
import { CardapioMesa } from "./cardapio-mesa";

const cardapio = (tema: Cardapio["restaurante"]["tema"]): Cardapio => ({
  restaurante: { slug: "demo", nome: "Casa", observacoes: true, tema, idiomas: ["pt"], assinatura: { pagoAte: null, bloqueado: false } },
  mesa: 3,
  categorias: [{ id: "c1", nome: "Pratos" }],
  produtos: [{ id: "p1", categoriaId: "c1", nome: "Risoto", descricao: "Cogumelos frescos", precoCentavos: 5800, ativo: true }],
});
const acoes = { onAbrirProduto: vi.fn(), onAdicionarRapido: vi.fn(), onChamarGarcom: vi.fn() };

describe("CardapioMesa em cada layout", () => {
  it("Fresco: manchete padrão, sem descrição no cartão", () => {
    render(<CardapioMesa cardapio={cardapio("fresco")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Peça diretoda sua mesa.");
    expect(screen.queryByText("Cogumelos frescos")).toBeNull();
  });

  it("Bistrô: cumprimenta o cliente pelo nome e mostra a descrição", () => {
    render(<CardapioMesa cardapio={cardapio("bistro")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Olá, Ana.O que vai ser hoje?");
    expect(screen.getByText("Cogumelos frescos")).toBeInTheDocument();
  });

  it("Noite: carta da noite com descrição", () => {
    render(<CardapioMesa cardapio={cardapio("noite")} cliente="Ana" {...acoes} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Carta danoite");
    expect(screen.getByText("Cogumelos frescos")).toBeInTheDocument();
  });
});
