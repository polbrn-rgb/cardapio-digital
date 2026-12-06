import type { NextConfig } from "next";
import { padroesDeFotos } from "./src/lib/imagens-remotas";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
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
