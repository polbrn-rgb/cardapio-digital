import type { Metadata } from "next";
import { CardapioDemo } from "./cardapio-demo";

export const metadata: Metadata = { title: "Demonstração · Cardápio Digital" };

export default function DemoPage() {
  return <CardapioDemo />;
}
