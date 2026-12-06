import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EscolherArea } from "./escolher-area";

vi.mock("@/app/equipe/acoes", () => ({ sairDaEquipe: vi.fn() }));

const destino = (slug: string, nome: string, area: "admin" | "cozinha" | "garcom") => ({ slug, nome, area, url: `/r/${slug}/${area}` });

describe("EscolherArea", () => {
  it("mostra só as áreas liberadas, com link para cada uma", () => {
    render(<EscolherArea dono={false} destinos={[destino("bar", "Bar", "cozinha"), destino("bar", "Bar", "garcom")]} />);
    expect(screen.getByRole("link", { name: /Cozinha/ })).toHaveAttribute("href", "/r/bar/cozinha");
    expect(screen.getByRole("link", { name: /Garçom/ })).toHaveAttribute("href", "/r/bar/garcom");
    expect(screen.queryByRole("link", { name: /Administrador/ })).toBeNull();
    expect(screen.queryByRole("link", { name: /plataforma/i })).toBeNull();
  });

  it("o dono vê o painel da plataforma", () => {
    render(<EscolherArea dono destinos={[]} />);
    expect(screen.getByRole("link", { name: /Painel da plataforma/ })).toHaveAttribute("href", "/plataforma");
  });

  it("sem nenhuma área, explica o que fazer", () => {
    render(<EscolherArea dono={false} destinos={[]} />);
    expect(screen.getByText(/Peça ao administrador/)).toBeInTheDocument();
  });
});
