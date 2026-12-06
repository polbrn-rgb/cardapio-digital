export const metadata = { title: "Sem internet" };

export default function Offline() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-extrabold">Sem internet</h1>
      <p className="text-texto-suave">Confira o Wi-Fi ou os dados do celular. Assim que a conexão voltar, é só recarregar.</p>
    </main>
  );
}
