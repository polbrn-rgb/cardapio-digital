import { act, render, screen } from "@testing-library/react";
import { Activity } from "react";
import { describe, expect, it } from "vitest";
import { useEnviando } from "./use-enviando";

function Botao() {
  const [enviando, setEnviando] = useEnviando();
  return <button onClick={() => setEnviando(true)}>{enviando ? "Enviando…" : "Enviar"}</button>;
}

describe("useEnviando", () => {
  it("volta a false quando a tela é escondida e reaparece (voltar do navegador)", () => {
    const { rerender } = render(<Activity mode="visible"><Botao /></Activity>);
    act(() => screen.getByRole("button").click());
    expect(screen.getByRole("button")).toHaveTextContent("Enviando…");
    rerender(<Activity mode="hidden"><Botao /></Activity>);
    rerender(<Activity mode="visible"><Botao /></Activity>);
    expect(screen.getByRole("button")).toHaveTextContent("Enviar");
  });
});
