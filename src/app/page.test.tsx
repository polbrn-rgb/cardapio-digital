import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("Página inicial", () => {
  it("mostra o nome do produto", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Cardápio Digital" }),
    ).toBeInTheDocument();
  });
});
