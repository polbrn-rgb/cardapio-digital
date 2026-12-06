import type { MetadataRoute } from "next";
import { manifestoDaEquipe } from "@/domain/manifesto";

export default function manifest(): MetadataRoute.Manifest {
  return manifestoDaEquipe();
}
