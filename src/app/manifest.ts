import type { MetadataRoute } from "next";
import { manifestoDaTela } from "@/domain/manifesto";

export default function manifest(): MetadataRoute.Manifest {
  return manifestoDaTela("", "");
}
