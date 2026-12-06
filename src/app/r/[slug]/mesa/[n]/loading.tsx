/** Esqueleto mostrado enquanto o cardápio carrega. */
export default function Carregando() {
  const bloco = "animate-pulse rounded-card bg-superficie";
  return (
    <main aria-busy="true" aria-label="Carregando cardápio" className="mx-auto flex w-full max-w-xl flex-col gap-4 px-5 pt-5">
      <div className="flex items-center gap-3">
        <div className={`size-11 ${bloco}`} />
        <div className={`h-10 flex-1 ${bloco}`} />
      </div>
      <div className={`h-16 w-2/3 ${bloco}`} />
      <div className={`h-[50px] ${bloco}`} />
      <div className="grid grid-cols-2 gap-3.5">
        {[1, 2, 3, 4].map((i) => <div key={i} className={`aspect-square ${bloco}`} />)}
      </div>
    </main>
  );
}
