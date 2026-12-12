import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { postarStatus, removerStatus } from "@/app/r/[slug]/admin/acoes";
import type { DadosAdmin } from "@/lib/repositorio/tipos-admin";
import { AbaStatus } from "./aba-status";

vi.mock("@/app/r/[slug]/admin/acoes", () => ({ postarStatus: vi.fn(), removerStatus: vi.fn() }));
// o envio da foto tem teste próprio; aqui só importa a URL que volta
vi.mock("./campo-foto", () => ({
  CampoFoto: ({ url, onMudar }: { url?: string; onMudar: (u: string) => void }) =>
    <button type="button" onClick={() => onMudar("https://x/nova.webp")}>{url ? "Trocar foto" : "Escolher foto"}</button>,
}));

const agora = Date.now();
const foto = (id: string, minutosAtras: number, legenda?: string) =>
  ({ id, fotoUrl: `https://x/${id}.webp`, legenda, criadoEm: new Date(agora - minutosAtras * 60_000).toISOString() });

function abrir(status: DadosAdmin["status"]) {
  const aplicar = vi.fn().mockResolvedValue(true);
  render(<AbaStatus slug="demo" dados={{ status } as DadosAdmin} aplicar={aplicar} avisar={vi.fn()} />);
  return { aplicar };
}

beforeEach(() => {
  vi.mocked(postarStatus).mockReset().mockResolvedValue({ ok: true, dados: {} as DadosAdmin });
  vi.mocked(removerStatus).mockReset().mockResolvedValue({ ok: true, dados: {} as DadosAdmin });
});

describe("AbaStatus", () => {
  it("lista as fotos no ar com legenda e quanto falta para sair", () => {
    abrir([foto("a", 60, "Chope em dobro"), foto("b", 30)]);
    const lista = screen.getByRole("list", { name: "Fotos no ar" });
    expect(within(lista).getAllByRole("listitem")).toHaveLength(2);
    expect(lista).toHaveTextContent(/Chope em dobro.*sai em 23 h.*Sem legenda.*sai em 23 h/);
  });

  it("posta foto com legenda e limpa o formulário", async () => {
    const { aplicar } = abrir([]);
    const postar = screen.getByRole("button", { name: "Postar no status" });
    expect(postar).toBeDisabled(); // sem foto, não posta
    await userEvent.click(screen.getByRole("button", { name: "Escolher foto" }));
    await userEvent.type(screen.getByLabelText("Legenda (opcional)"), "Música ao vivo hoje");
    expect(screen.getByText("19/120")).toBeInTheDocument();
    await userEvent.click(postar);
    expect(postarStatus).toHaveBeenCalledWith("demo", { fotoUrl: "https://x/nova.webp", legenda: "Música ao vivo hoje" });
    expect(aplicar).toHaveBeenCalledWith(expect.any(Promise), "Foto postada no status.");
    expect(screen.getByLabelText("Legenda (opcional)")).toHaveValue("");
  });

  it("com 5 fotos no ar, avisa e não deixa postar", () => {
    abrir([1, 2, 3, 4, 5].map((n) => foto(String(n), n)));
    expect(screen.getByText(/O status está cheio/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Postar no status" })).toBeNull();
  });

  it("remove com confirmação", async () => {
    abrir([foto("a", 10, "Promo")]);
    await userEvent.click(screen.getByRole("button", { name: "Remover" }));
    expect(removerStatus).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Toque de novo para remover" }));
    expect(removerStatus).toHaveBeenCalledWith("demo", "a");
  });
});
