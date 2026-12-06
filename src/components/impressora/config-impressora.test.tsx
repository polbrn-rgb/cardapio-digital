import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { CONFIG_PADRAO } from "@/lib/impressora";
import { ConfigImpressora } from "./config-impressora";

afterEach(() => vi.unstubAllGlobals());

it("muda a largura e a conexão, e só mostra o que o navegador aceita", async () => {
  vi.stubGlobal("navigator", { serial: {} });
  const onMudar = vi.fn();
  render(<ConfigImpressora uso="cozinha" config={CONFIG_PADRAO} onMudar={onMudar} onImprimir={vi.fn()} />);
  expect(screen.queryByRole("button", { name: /Bluetooth/ })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "58 mm" }));
  expect(onMudar).toHaveBeenLastCalledWith({ ...CONFIG_PADRAO, largura: 58 });
  await userEvent.click(screen.getByRole("button", { name: /porta serial/ }));
  expect(onMudar).toHaveBeenLastCalledWith({ ...CONFIG_PADRAO, conexao: "serial" });
});

it("cozinha liga a impressão automática; caixa com ESC/POS liga a gaveta", async () => {
  vi.stubGlobal("navigator", { serial: {} });
  const onMudar = vi.fn();
  const { rerender } = render(<ConfigImpressora uso="cozinha" config={CONFIG_PADRAO} onMudar={onMudar} onImprimir={vi.fn()} />);
  await userEvent.click(screen.getByLabelText("Imprimir sozinho cada pedido confirmado"));
  expect(onMudar).toHaveBeenLastCalledWith({ ...CONFIG_PADRAO, automatico: true });
  rerender(<ConfigImpressora uso="caixa" config={{ ...CONFIG_PADRAO, conexao: "serial" }} onMudar={onMudar} onImprimir={vi.fn()} />);
  // "Conectar" fica dentro da opção escolhida, sem empurrar o resto da tela
  expect(screen.getByRole("button", { name: /porta serial/ }).nextElementSibling).toHaveTextContent("Conectar impressora");
  await userEvent.click(screen.getByLabelText("Abrir a gaveta ao receber em dinheiro"));
  expect(onMudar).toHaveBeenLastCalledWith({ ...CONFIG_PADRAO, conexao: "serial", gaveta: true });
});

it("imprime o teste e mostra o erro, se houver", async () => {
  const onImprimir = vi.fn().mockResolvedValue("Impressora não conectada.");
  render(<ConfigImpressora uso="caixa" config={CONFIG_PADRAO} onMudar={vi.fn()} onImprimir={onImprimir} />);
  await userEvent.click(screen.getByRole("button", { name: "Imprimir teste" }));
  expect(onImprimir).toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Impressora não conectada."));
  expect(screen.getByRole("button", { name: "Imprimir teste" })).toBeEnabled();
});
