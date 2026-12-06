/** Esqueleto mostrado enquanto uma lista (ex.: a conta) carrega. */
export function CarregandoLista({ rotulo }: { rotulo: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={rotulo} className="flex flex-col gap-3 py-2">
      {[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-card bg-superficie" />)}
    </div>
  );
}
