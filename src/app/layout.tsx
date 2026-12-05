import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { fresco } from "@/themes/fresco";
import { temaParaCssVars } from "@/themes/tema";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--fonte-corpo", subsets: ["latin"] });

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
    <html lang="pt-BR" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col" style={temaParaCssVars(fresco) as CSSProperties}>
        {children}
      </body>
    </html>
  );
}
