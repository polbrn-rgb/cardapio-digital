import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Cormorant_Garamond, DM_Sans, Fraunces, Inter, Manrope, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import { RegistrarSW } from "@/components/registrar-sw";
import { marcaZeroEspera } from "@/themes/marca";
import { temaParaCssVars } from "@/themes/tema";
import "./globals.css";

// Marca Zero Espera (telas da equipe e site).
const dmSans = DM_Sans({ variable: "--f-dm-sans", subsets: ["latin"] });
const oswald = Oswald({ variable: "--f-oswald", weight: ["600", "700"], subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--f-jakarta", subsets: ["latin"], preload: false });
// Fontes dos layouts do cardápio: sem preload; o navegador só baixa se o layout for usado.
const inter = Inter({ variable: "--f-inter", subsets: ["latin"], preload: false });
const fraunces = Fraunces({ variable: "--f-fraunces", subsets: ["latin"], preload: false });
const manrope = Manrope({ variable: "--f-manrope", subsets: ["latin"], preload: false });
const cormorant = Cormorant_Garamond({ variable: "--f-cormorant", weight: ["500", "600"], subsets: ["latin"], preload: false });
const fontes = [dmSans, oswald, jakarta, inter, fraunces, manrope, cormorant].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "Zero Espera",
  description: "Pedidos pelo celular: cardápio digital, cozinha e garçom em sincronia.",
  appleWebApp: { capable: true, title: "Zero Espera", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: marcaZeroEspera.cores.fundo,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fontes} h-full antialiased`}>
      <body className="flex min-h-full flex-col" style={temaParaCssVars(marcaZeroEspera) as CSSProperties}>
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
