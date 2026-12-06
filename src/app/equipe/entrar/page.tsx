"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { TelaLogin } from "@/components/equipe/tela-login";
import { entrarEquipe } from "../acoes";

function Login() {
  const volta = useSearchParams().get("volta");
  return <TelaLogin onEntrar={(email, senha) => entrarEquipe(email, senha, volta)} />;
}

export default function EntrarPage() {
  return <Suspense><Login /></Suspense>;
}
