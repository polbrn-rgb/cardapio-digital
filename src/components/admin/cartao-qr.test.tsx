import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { CartaoQr } from "./cartao-qr";

const svg = '<svg data-testid="qr" viewBox="0 0 10 10"></svg>';

it("mostra o restaurante, a mesa e o QR no tamanho A6 (105 × 148 mm)", () => {
  render(<ul><CartaoQr restaurante="Bistrô do Zé" numero={7} svg={svg} /></ul>);
  const cartao = screen.getByRole("listitem", { name: "QR da mesa 7" });
  expect([cartao.style.width, cartao.style.height]).toEqual(["105mm", "148mm"]);
  expect(cartao).toHaveTextContent("Bistrô do Zé");
  expect(cartao).toHaveTextContent("Mesa 7");
  expect(screen.getByTestId("qr")).toBeInTheDocument();
  expect(cartao.querySelector("img")).toBeNull();
});

it("com logo, ela vai no centro do QR e ocupa 24% do lado", () => {
  render(<ul><CartaoQr restaurante="Bistrô" numero={1} svg={svg} logoUrl="https://exemplo.com/logo.png" /></ul>);
  const logo = screen.getByRole("listitem").querySelector("img")!;
  expect(logo).toHaveAttribute("src", "https://exemplo.com/logo.png");
  expect(logo.parentElement).toHaveStyle({ width: "24%", height: "24%" });
  expect(logo.parentElement).toHaveClass("top-1/2", "left-1/2");
});

it("a cor da marca pinta a faixa e o número da mesa, com texto legível", () => {
  render(<ul><CartaoQr restaurante="Bistrô" numero={3} svg={svg} corDestaque="#F5C518" /></ul>);
  expect(screen.getByRole("listitem")).toHaveStyle({ borderTopColor: "#F5C518" });
  expect(screen.getByText("Mesa 3")).toHaveStyle({ background: "#F5C518", color: "#141414" });
});
