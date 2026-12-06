import { validarNomeCliente } from "@/domain/cliente";
import { statusInicialPedido } from "@/domain/pedido";
import { categoriasDemo, produtosDemo } from "./dados-demo";
import type { Acesso, ItemContaMesa, ItemPedido, Repositorio } from "./tipos";

interface Pessoa { guestId: string; nome: string }
interface Conta { confirmada: boolean; pessoas: Map<string, Pessoa>; itens: ItemContaMesa[]; alertas: Set<string> }

const SLUG = "demo";
const MESAS = 30;
const TAXA = 10;

/** Versão em memória do banco (demo e testes). Segue as regras de supabase/migrations/0003. */
export function criarRepositorioMemoria(): Repositorio {
  const contas = new Map<number, Conta>();
  const mesaValida = (slug: string, mesa: number) => slug === SLUG && Number.isInteger(mesa) && mesa >= 1 && mesa <= MESAS;

  function pessoaDaMesa({ slug, mesa, dispositivo }: Acesso) {
    const conta = mesaValida(slug, mesa) ? contas.get(mesa) : undefined;
    const pessoa = conta?.pessoas.get(dispositivo);
    if (!conta || !pessoa) throw new Error("Entre na mesa antes de continuar.");
    return { conta, pessoa };
  }

  function montarItem(item: ItemPedido, pessoa: Pessoa, status: ItemContaMesa["status"]): ItemContaMesa {
    const produto = produtosDemo.find((p) => p.id === item.produtoId && p.ativo);
    if (!produto) throw new Error("Produto indisponível.");
    if (!Number.isInteger(item.qtd) || item.qtd < 1 || item.qtd > 50) throw new Error("Quantidade inválida.");
    const adicionais = item.adicionais.map((id) => {
      const a = produto.adicionais?.find((x) => x.id === id);
      if (!a) throw new Error("Adicional inválido.");
      return a;
    });
    return {
      guestId: pessoa.guestId, nomeCliente: pessoa.nome, produtoId: produto.id, nome: produto.nome,
      precoCentavos: produto.precoCentavos, qtd: item.qtd, adicionais, obs: item.obs?.trim().slice(0, 140) || undefined, status,
    };
  }

  return {
    async carregarCardapio(slug, mesa) {
      if (!mesaValida(slug, mesa)) return null;
      return { restaurante: { slug, nome: "Seu Restaurante" }, mesa, categorias: categoriasDemo, produtos: produtosDemo };
    },

    async abrirMesa({ slug, mesa, dispositivo }, nomeInformado) {
      const nome = validarNomeCliente(nomeInformado);
      if (!nome.ok) throw new Error(nome.erro);
      if (!mesaValida(slug, mesa)) throw new Error("Mesa não encontrada.");
      const conta = contas.get(mesa) ?? { confirmada: false, pessoas: new Map(), itens: [], alertas: new Set<string>() };
      contas.set(mesa, conta);
      const guestId = conta.pessoas.get(dispositivo)?.guestId ?? `g${conta.pessoas.size + 1}`;
      conta.pessoas.set(dispositivo, { guestId, nome: nome.nome });
    },

    async fazerPedido(acesso, itens) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      if (itens.length < 1 || itens.length > 50) throw new Error("Pedido vazio ou grande demais.");
      const status = statusInicialPedido({ contaConfirmada: conta.confirmada });
      conta.itens.push(...itens.map((i) => montarItem(i, pessoa, status)));
      return status;
    },

    async verConta(acesso) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      return { confirmada: conta.confirmada, meuGuestId: pessoa.guestId, taxaServico: TAXA, itens: [...conta.itens] };
    },

    async criarAlerta(acesso, tipo) {
      pessoaDaMesa(acesso).conta.alertas.add(tipo);
    },
  };
}
