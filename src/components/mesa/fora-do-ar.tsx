/** Cardápio de restaurante com o acesso suspenso (mensalidade). */
export function ForaDoAr({ nome }: { nome: string }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-extrabold tracking-tight">{nome}</h1>
      <p className="max-w-xs text-texto-suave">O cardápio digital está indisponível no momento. Chame um atendente para fazer seu pedido.</p>
    </main>
  );
}
