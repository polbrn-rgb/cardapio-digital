import { cartao } from "../admin/estilo";

/** Senha provisória mostrada uma única vez para quem deu o acesso passar adiante. */
export function CartaoSenha({ email, senha, nova }: { email: string; senha: string; nova?: boolean }) {
  return (
    <div role="status" className={`${cartao} flex flex-col gap-1 ring-2 ring-destaque`}>
      <p className="font-bold">{nova ? `Senha nova para ${email}` : `Conta criada para ${email}`}</p>
      <p className="text-sm text-texto-suave">Passe esta senha provisória só para essa pessoa (ela não aparece de novo). No primeiro login ela escolhe a própria senha:</p>
      <p className="font-mono text-2xl font-bold tracking-wider select-all">{senha}</p>
    </div>
  );
}
