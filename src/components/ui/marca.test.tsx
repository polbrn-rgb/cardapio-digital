import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Marca } from "./marca";

describe("Marca", () => {
  it("mostra a logo Zero Espera dentro do círculo marrom da marca", () => {
    const { container } = render(<Marca />);
    const circulo = container.querySelector("img")?.parentElement;
    expect(circulo?.className).toContain("rounded-full");
    expect(circulo?.className).toContain("bg-superficie");
  });
});
