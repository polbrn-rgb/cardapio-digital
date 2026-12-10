/** Logo Zero Espera (celular, feixe, cronômetro e garfo) com o nome ao lado. */
export function Marca() {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="flex size-[72px] shrink-0 items-center justify-center rounded-full bg-superficie">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático, sem otimização */}
        <img src="/logo.svg" alt="" width={56} height={27} />
      </div>
      <div className="flex flex-col gap-1.5 leading-none">
        <span className="font-titulo text-[22px] font-bold tracking-wide uppercase">Zero Espera</span>
        <span className="font-mono text-[11px] tracking-widest text-texto-suave uppercase">Pedidos pelo celular</span>
      </div>
    </div>
  );
}
