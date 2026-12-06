import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Cormorant_Garamond, Fraunces, Inter, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import { RegistrarSW } from "@/components/registrar-sw";
import { fresco } from "@/themes/fresco";
import { temaParaCssVars } from "@/themes/tema";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--f-jakarta", subsets: ["latin"] });
// Fontes dos outros layouts: sem preload; o navegador só baixa se o layout for usado.
const inter = Inter({ variable: "--f-inter", subsets: ["latin"], preload: false });
const fraunces = Fraunces({ variable: "--f-fraunces", subsets: ["latin"], preload: false });
const manrope = Manrope({ variable: "--f-manrope", subsets: ["latin"], preload: false });
const cormorant = Cormorant_Garamond({ variable: "--f-cormorant", weight: ["500", "600"], subsets: ["latin"], preload: false });
const fontes = [jakarta, inter, fraunces, manrope, cormorant].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "Cardápio Digital",
  description: "Veja o cardápio, faça pedidos e acompanhe sua conta pelo celular.",
  appleWebApp: { capable: true, title: "Cardápio", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: fresco.cores.fundo,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fontes} h-full antialiased`}>
      <body className="flex min-h-full flex-col" style={temaParaCssVars(fresco) as CSSProperties}>
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
