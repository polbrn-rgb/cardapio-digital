"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { TelaEsqueci } from "@/components/equipe/tela-esqueci";
import { esqueciSenha } from "../acoes";

function Esqueci() {
  return <TelaEsqueci expirado={useSearchParams().has("expirado")} onEnviar={esqueciSenha} />;
}

export default function EsqueciPage() {
  return <Suspense><Esqueci /></Suspense>;
}
