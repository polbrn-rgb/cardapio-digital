/** Mensagem rápida no topo da tela (toast). */
export function Aviso({ mensagem }: { mensagem: string | null }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
      {mensagem && (
        <p className="animate-[aparecer_200ms_ease-out] rounded-2xl bg-escuro px-5 py-3 text-sm font-bold text-sobre-escuro shadow-lg">
          {mensagem}
        </p>
      )}
    </div>
  );
}
