import { validarNomeCliente } from "@/domain/cliente";
import { statusInicialPedido } from "@/domain/pedido";
import type { ItemConta } from "@/domain/tipos";
import { categoriasDemo, produtosDemo } from "./dados-demo";
import { criarEstado, MESAS_DEMO, SLUG_DEMO, TAXA_DEMO, type Estado, type Pessoa } from "./estado-memoria";
import { criarEquipeMemoria } from "./memoria-equipe";
import type { Acesso, ItemPedido, Repositorio, RepositorioEquipe } from "./tipos";

const mesaValida = (slug: string, mesa: number) => slug === SLUG_DEMO && Number.isInteger(mesa) && mesa >= 1 && mesa <= MESAS_DEMO;

function montarItem(item: ItemPedido, pessoa: Pessoa): ItemConta {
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
    precoCentavos: produto.precoCentavos, qtd: item.qtd, adicionais, obs: item.obs?.trim().slice(0, 140) || undefined,
  };
}

/** Lado do cliente da versão em memória. Segue as regras de supabase/migrations/0003. */
function criarClienteMemoria(estado: Estado): Repositorio {
  function pessoaDaMesa({ slug, mesa, dispositivo }: Acesso) {
    const conta = mesaValida(slug, mesa) ? estado.contas.get(mesa) : undefined;
    const pessoa = conta?.pessoas.get(dispositivo);
    if (!conta || !pessoa) throw new Error("Entre na mesa antes de continuar.");
    return { conta, pessoa };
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
      const conta = estado.contas.get(mesa) ?? { id: estado.novoId("t"), mesa, confirmada: false, pessoas: new Map() };
      estado.contas.set(mesa, conta);
      const guestId = conta.pessoas.get(dispositivo)?.guestId ?? estado.novoId("g");
      conta.pessoas.set(dispositivo, { guestId, nome: nome.nome });
    },

    async fazerPedido(acesso, itens) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      if (itens.length < 1 || itens.length > 50) throw new Error("Pedido vazio ou grande demais.");
      const status = statusInicialPedido({ contaConfirmada: conta.confirmada });
      const montados = itens.map((i) => montarItem(i, pessoa));
      estado.pedidos.push({ id: estado.novoId("o"), conta, pessoa, status, criadoEm: new Date().toISOString(), itens: montados, concluido: false });
      return status;
    },

    async verConta(acesso) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      const itens = estado.pedidos.filter((p) => p.conta === conta).flatMap((p) => p.itens.map((i) => ({ ...i, status: p.status })));
      return { confirmada: conta.confirmada, meuGuestId: pessoa.guestId, taxaServico: TAXA_DEMO, itens };
    },

    async criarAlerta(acesso, tipo) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      if (estado.alertas.some((a) => a.conta === conta && a.tipo === tipo && !a.atendido)) return;
      estado.alertas.push({ id: estado.novoId("a"), conta, pessoa, tipo, criadoEm: new Date().toISOString(), atendido: false });
    },
  };
}

export function criarMemoria(): { cliente: Repositorio; equipe: RepositorioEquipe } {
  const estado = criarEstado();
  return { cliente: criarClienteMemoria(estado), equipe: criarEquipeMemoria(estado) };
}

export const criarRepositorioMemoria = () => criarMemoria().cliente;
