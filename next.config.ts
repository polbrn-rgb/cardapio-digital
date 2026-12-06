import type { NextConfig } from "next";
import { padroesDeFotos } from "./src/lib/imagens-remotas";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Página inicial = site de vendas Zero Espera (HTML estático em public/site.html).
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/site.html" }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  images: { remotePatterns: padroesDeFotos(process.env.NEXT_PUBLIC_SUPABASE_URL) },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
