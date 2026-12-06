export default function NaoEncontrado() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-extrabold">Mesa não encontrada</h1>
      <p className="max-w-xs text-texto-suave">Escaneie de novo o QR Code da sua mesa ou chame um garçom.</p>
    </main>
  );
}
