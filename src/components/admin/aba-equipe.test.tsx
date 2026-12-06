import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { adicionarMembro, novaSenhaMembro } from "@/app/r/[slug]/admin/acoes";
import type { DadosAdmin } from "@/lib/repositorio/tipos-admin";
import { AbaEquipe } from "./aba-equipe";

vi.mock("@/app/r/[slug]/admin/acoes", () => ({ adicionarMembro: vi.fn(), removerMembro: vi.fn(), novaSenhaMembro: vi.fn() }));

const dados = {
  equipe: [
    { userId: "u1", email: "dono@x.com", papel: "admin", areas: [] },
    { userId: "u2", email: "ze@x.com", papel: "equipe", areas: ["cozinha"] },
  ],
} as unknown as DadosAdmin;

function abrir() {
  const avisar = vi.fn();
  const aplicar = vi.fn().mockResolvedValue(true);
  render(<AbaEquipe slug="demo" dados={dados} aplicar={aplicar} avisar={avisar} />);
  return { avisar, aplicar };
}

beforeEach(() => vi.mocked(adicionarMembro).mockReset().mockResolvedValue({ ok: true, dados: { dados, senhaProvisoria: undefined } }));

describe("AbaEquipe", () => {
  it("o administrador aparece sem áreas para mexer e sem botão de remover", () => {
    abrir();
    const admin = screen.getByText("dono@x.com").closest("li")!;
    expect(within(admin).getByText("Administrador · acesso a tudo")).toBeInTheDocument();
    expect(within(admin).queryByRole("checkbox")).toBeNull();
    expect(within(admin).queryByRole("button", { name: "Remover" })).toBeNull();
  });

  it("marcar o garçom para alguém da cozinha salva as duas áreas", async () => {
    abrir();
    const areas = screen.getByRole("group", { name: "Áreas de ze@x.com" });
    expect(within(areas).getByRole("checkbox", { name: "Cozinha" })).toBeChecked();
    await userEvent.click(within(areas).getByRole("checkbox", { name: "Garçom" }));
    expect(adicionarMembro).toHaveBeenCalledWith("demo", "ze@x.com", ["cozinha", "garcom"]);
  });

  it("não deixa ficar sem nenhuma área", async () => {
    const { avisar } = abrir();
    await userEvent.click(within(screen.getByRole("group", { name: "Áreas de ze@x.com" })).getByRole("checkbox", { name: "Cozinha" }));
    expect(adicionarMembro).not.toHaveBeenCalled();
    expect(avisar).toHaveBeenCalledWith(expect.stringContaining("Marque pelo menos uma área"));
  });

  it("dá acesso a um e-mail novo nas áreas marcadas", async () => {
    abrir();
    await userEvent.type(screen.getByLabelText("E-mail"), "ana@x.com");
    const novo = screen.getByRole("group", { name: "Áreas de novo acesso" });
    await userEvent.click(within(novo).getByRole("checkbox", { name: "Cozinha" }));
    await userEvent.click(screen.getByRole("button", { name: "Dar acesso" }));
    expect(adicionarMembro).toHaveBeenCalledWith("demo", "ana@x.com", ["garcom", "cozinha"]);
  });

  it("gera senha nova para quem esqueceu e mostra uma vez", async () => {
    vi.mocked(novaSenhaMembro).mockResolvedValue({ ok: true, dados: { email: "ze@x.com", senha: "abc123xyz" } });
    abrir();
    const ze = screen.getByText("ze@x.com").closest("li")!;
    await userEvent.click(within(ze).getByRole("button", { name: "Nova senha" }));
    await userEvent.click(within(ze).getByRole("button", { name: "Gerar senha" }));
    expect(novaSenhaMembro).toHaveBeenCalledWith("demo", "u2");
    expect(screen.getByRole("status")).toHaveTextContent("Senha nova para ze@x.com");
    expect(screen.getByText("abc123xyz")).toBeInTheDocument();
  });
});
