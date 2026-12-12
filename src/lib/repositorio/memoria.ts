import { statusAtivos } from "@/domain/status";
import { validarNomeCliente } from "@/domain/cliente";
import { faltaEscolher } from "@/domain/combo";
import { statusInicialPedido } from "@/domain/pedido";
import { faltaSabor } from "@/domain/sabores";
import { adicionaisDoItem, faltaSaborCombo } from "@/domain/sabores-combo";
import type { ItemConta } from "@/domain/tipos";
import { contaCompleta, criarEstado, SLUG_DEMO, type Estado, type Pessoa } from "./estado-memoria";
import { criarAdminMemoria } from "./memoria-admin";
import { criarEquipeMemoria } from "./memoria-equipe";
import type { Acesso, ItemPedido, Repositorio, RepositorioEquipe } from "./tipos";
import type { RepositorioAdmin } from "./tipos-admin";
import { criarPlataformaMemoria } from "./memoria-plataforma";
import type { RepositorioPlataforma } from "./tipos-plataforma";

function montarItem(estado: Estado, item: ItemPedido, pessoa: Pessoa): ItemConta {
  const produto = estado.loja.produtos.find((p) => p.id === item.produtoId && p.ativo);
  if (!produto) throw new Error("Produto indisponível.");
  if (!Number.isInteger(item.qtd) || item.qtd < 1 || item.qtd > 50) throw new Error("Quantidade inválida.");
  const ativos = estado.loja.produtos.filter((p) => p.ativo);
  const adicionais = adicionaisDoItem(produto, item.adicionais, ativos);
  if (adicionais.length !== item.adicionais.length) throw new Error("Adicional inválido.");
  if (faltaEscolher(produto.adicionais ?? [], item.adicionais).length) throw new Error("Escolha uma opção em cada grupo do combo.");
  if (faltaSabor(produto, item.adicionais) || faltaSaborCombo(produto, item.adicionais, ativos).length) throw new Error("Escolha o sabor.");
  return {
    guestId: pessoa.guestId, nomeCliente: pessoa.nome, produtoId: produto.id, nome: produto.nome,
    precoCentavos: produto.precoCentavos, qtd: item.qtd, adicionais, obs: item.obs?.trim().slice(0, 140) || undefined,
  };
}

/** Lado do cliente da versão em memória. Segue as regras de supabase/migrations/0003. */
function criarClienteMemoria(estado: Estado): Repositorio {
  const mesaValida = (slug: string, mesa: number) => slug === SLUG_DEMO && Number.isInteger(mesa) && mesa >= 1 && mesa <= estado.loja.mesas;

  function pessoaDaMesa({ slug, mesa, dispositivo }: Acesso) {
    const conta = mesaValida(slug, mesa) ? estado.contas.get(mesa) : undefined;
    const pessoa = conta?.pessoas.get(dispositivo);
    if (!conta || !pessoa) throw new Error("Entre na mesa antes de continuar.");
    return { conta, pessoa };
  }

  return {
    async carregarCardapio(slug, mesa) {
      if (!mesaValida(slug, mesa)) return null;
      const { marca, categorias, produtos } = estado.loja;
      const restaurante = { slug, nome: marca.nome, corDestaque: marca.corDestaque, logoUrl: marca.logoUrl, observacoes: marca.config.observacoes, tema: marca.tema, idiomas: marca.config.idiomas, assinatura: estado.loja.assinatura };
      return structuredClone({ restaurante, mesa, categorias, produtos, status: statusAtivos(estado.loja.status, new Date()) });
    },

    async abrirMesa({ slug, mesa, dispositivo }, nomeInformado) {
      const nome = validarNomeCliente(nomeInformado);
      if (!nome.ok) throw new Error(nome.erro);
      if (!mesaValida(slug, mesa)) throw new Error("Mesa não encontrada.");
      const conta = estado.contas.get(mesa) ?? { id: estado.novoId("t"), mesa, confirmada: false, abertaEm: new Date().toISOString(), pessoas: new Map() };
      estado.contas.set(mesa, conta);
      const guestId = conta.pessoas.get(dispositivo)?.guestId ?? estado.novoId("g");
      conta.pessoas.set(dispositivo, { guestId, nome: nome.nome });
    },

    async fazerPedido(acesso, itens) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      if (itens.length < 1 || itens.length > 50) throw new Error("Pedido vazio ou grande demais.");
      const status = statusInicialPedido({ contaConfirmada: conta.confirmada });
      const montados = itens.map((i) => montarItem(estado, i, pessoa));
      estado.pedidos.push({ id: estado.novoId("o"), conta, pessoa, status, criadoEm: new Date().toISOString(), itens: montados, concluido: false });
      return status;
    },

    async verConta(acesso) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      return { ...contaCompleta(estado, conta), meuGuestId: pessoa.guestId };
    },

    async criarAlerta(acesso, tipo) {
      const { conta, pessoa } = pessoaDaMesa(acesso);
      if (estado.alertas.some((a) => a.conta === conta && a.tipo === tipo && !a.atendido)) return;
      estado.alertas.push({ id: estado.novoId("a"), conta, pessoa, tipo, criadoEm: new Date().toISOString(), atendido: false });
    },
  };
}

export function criarMemoria(): { cliente: Repositorio; equipe: RepositorioEquipe; admin: RepositorioAdmin; plataforma: RepositorioPlataforma } {
  const estado = criarEstado();
  return {
    cliente: criarClienteMemoria(estado), equipe: criarEquipeMemoria(estado),
    admin: criarAdminMemoria(estado), plataforma: criarPlataformaMemoria(estado),
  };
}

export const criarRepositorioMemoria = () => criarMemoria().cliente;
