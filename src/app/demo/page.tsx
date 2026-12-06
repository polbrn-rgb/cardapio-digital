import { redirect } from "next/navigation";

/** Atalho para apresentar o app: abre a mesa 12 do restaurante de demonstração. */
export default function DemoPage() {
  redirect("/r/demo/mesa/12");
}
