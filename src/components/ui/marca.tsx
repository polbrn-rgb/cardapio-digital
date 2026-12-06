/** Logo Zero Espera (celular, feixe, cronômetro e garfo) com o nome ao lado. */
export function Marca() {
  return (
    <div className="mb-4 flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático, sem otimização */}
      <img src="/logo.svg" alt="" width={78} height={38} />
      <div className="flex flex-col leading-none">
        <span className="font-titulo text-[22px] font-bold tracking-wide uppercase">Zero Espera</span>
        <span className="font-mono text-[11px] tracking-widest text-texto-suave uppercase">Pedidos pelo celular</span>
      </div>
    </div>
  );
}
