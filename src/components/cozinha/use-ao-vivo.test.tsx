import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAoVivo } from "./use-ao-vivo";

type Status = (s: string) => void;
const canal = { on: vi.fn(), subscribe: vi.fn() };
const db = {
  channel: vi.fn(() => canal),
  removeChannel: vi.fn(),
  auth: { getSession: vi.fn(async () => ({ data: { session: { access_token: "tk" } } })) },
  realtime: { setAuth: vi.fn() },
};
let cliente: typeof db | null = db;
vi.mock("@/lib/auth/navegador", () => ({ clienteNavegador: () => cliente }));

let status: Status = () => {};
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  cliente = db;
  canal.on.mockReturnValue(canal);
  canal.subscribe.mockImplementation((cb: Status) => { status = cb; return canal; });
});
afterEach(() => vi.useRealTimers());

const montar = async () => {
  const atualizar = vi.fn();
  const r = renderHook(() => useAoVivo(atualizar));
  await act(async () => {}); // espera a sessão entrar no tempo real
  return { atualizar, ...r };
};

describe("useAoVivo", () => {
  it("entra no tempo real com o login da equipe antes de assinar", async () => {
    await montar();
    expect(db.realtime.setAuth).toHaveBeenCalledWith("tk");
    expect(canal.subscribe).toHaveBeenCalled();
  });

  it("atualiza ao conectar (pega o que mudou enquanto estava fora)", async () => {
    const { atualizar } = await montar();
    act(() => status("SUBSCRIBED"));
    expect(atualizar).toHaveBeenCalledTimes(1);
  });

  it("reconecta sozinho quando o canal cai", async () => {
    await montar();
    act(() => status("CHANNEL_ERROR"));
    await act(async () => { await vi.advanceTimersByTimeAsync(2_000); });
    expect(db.removeChannel).toHaveBeenCalled();
    expect(db.channel).toHaveBeenCalledTimes(2);
  });

  it("atualiza na hora quando o celular volta da tela bloqueada", async () => {
    const { atualizar } = await montar();
    act(() => { document.dispatchEvent(new Event("visibilitychange")); });
    expect(atualizar).toHaveBeenCalled();
  });

  it("consulta a cada 5 s por segurança", async () => {
    const { atualizar } = await montar();
    act(() => { vi.advanceTimersByTime(5_000); });
    expect(atualizar).toHaveBeenCalledTimes(1);
  });

  it("sem Supabase, consulta a cada 3 s", async () => {
    cliente = null;
    const { atualizar } = await montar();
    act(() => { vi.advanceTimersByTime(3_000); });
    expect(atualizar).toHaveBeenCalledTimes(1);
  });

  it("solta o canal ao sair da tela", async () => {
    const { unmount } = await montar();
    unmount();
    expect(db.removeChannel).toHaveBeenCalledWith(canal);
  });
});
