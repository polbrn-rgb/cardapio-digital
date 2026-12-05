import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CampoBusca } from "./campo-busca";

describe("CampoBusca", () => {
  it("tem rótulo acessível e avisa o que foi digitado", async () => {
    const onMudar = vi.fn();
    render(<CampoBusca valor="" onMudar={onMudar} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Buscar no cardápio" }), "a");
    expect(onMudar).toHaveBeenCalledWith("a");
  });
});
