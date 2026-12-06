"use client";

import { useCallback, useEffect, useState } from "react";
import { adicionarItem, alterarQuantidade, contarItens, totalCarrinho } from "@/domain/carrinho";
import type { ItemCarrinho, Produto } from "@/domain/tipos";
import type { Cardapio, ContaMesa } from "@/lib/repositorio/tipos";
import { buscarConta, criarAlerta, enviarPedido, entrarNaMesa } from "@/app/r/[slug]/mesa/[n]/acoes";
import { Aviso } from "../ui/aviso";
import { BarraPedido } from "../ui/barra-pedido";
import { CarregandoLista } from "../ui/carregando-lista";
import { Folha } from "../ui/folha";
import { CardapioMesa } from "./cardapio-mesa";
import { FolhaCarrinho } from "./folha-carrinho";
import { FolhaConta } from "./folha-conta";
import { FolhaProduto } from "./folha-produto";
import { TelaNome } from "./tela-nome";
import { chaveNome, useDispositivo } from "./use-dispositivo";

type Gaveta = { tipo: "produto"; produto: Produto } | { tipo: "carrinho" } | { tipo: "conta"; conta: ContaMesa | null } | null;

const paraItem = (p: Produto): ItemCarrinho => ({ produtoId: p.id, nome: p.nome, precoCentavos: p.precoCentavos, qtd: 1, adicionais: [] });

export function AppMesa({ cardapio }: { cardapio: Cardapio }) {
  const dispositivo = useDispositivo();
  const { slug } = cardapio.restaurante;
  const acesso = dispositivo ? { slug, mesa: cardapio.mesa, dispositivo } : null;
  const [cliente, setCliente] = useState<string | null>(null);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [gaveta, setGaveta] = useState<Gaveta>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const fechar = useCallback(() => setGaveta(null), []);

  const avisar = (msg: string) => { setAviso(msg); setTimeout(() => setAviso(null), 3000); };

  async function entrar(nome: string) {
    if (!acesso) return "Aguarde um instante e tente de novo.";
    const r = await entrarNaMesa(acesso, nome);
    if (!r.ok) return r.erro;
    localStorage.setItem(chaveNome(slug, cardapio.mesa), nome);
    setCliente(nome);
    return null;
  }

  // Quem já entrou nesta mesa neste celular volta direto para o cardápio.
  useEffect(() => {
    if (!dispositivo) return;
    const salvo = localStorage.getItem(chaveNome(slug, cardapio.mesa));
    if (!salvo) return;
    entrarNaMesa({ slug, mesa: cardapio.mesa, dispositivo }, salvo).then((r) => r.ok && setCliente(salvo));
  }, [dispositivo, slug, cardapio.mesa]);

  if (!cliente || !acesso) {
    return <TelaNome restaurante={cardapio.restaurante.nome} mesa={cardapio.mesa} pronto={!!acesso} onEntrar={entrar} />;
  }

  const adicionar = (item: ItemCarrinho) => {
    setCarrinho((c) => adicionarItem(c, item));
    setGaveta(null);
    avisar(`${item.nome} no pedido`);
  };

  async function enviar() {
    setEnviando(true);
    const r = await enviarPedido(acesso!, carrinho);
    setEnviando(false);
    if (!r.ok) return avisar(r.erro);
    setCarrinho([]);
    setGaveta(null);
    avisar(r.dados === "realizado" ? "Pedido enviado para a cozinha!" : "Pedido enviado! O garçom vai confirmar.");
  }

  async function abrirConta() {
    setGaveta({ tipo: "conta", conta: null });
    const r = await buscarConta(acesso!);
    if (!r.ok) {
      setGaveta(null);
      return avisar(r.erro);
    }
    setGaveta((atual) => (atual?.tipo === "conta" ? { tipo: "conta", conta: r.dados } : atual));
  }

  async function alertar(tipo: "garcom" | "conta") {
    const r = await criarAlerta(acesso!, tipo);
    avisar(!r.ok ? r.erro : tipo === "garcom" ? "Garçom chamado! Já vamos até você." : "Conta solicitada! Já vamos até você.");
  }

  return (
    <>
      <Aviso mensagem={aviso} />
      <div inert={gaveta !== null}>
      <CardapioMesa cardapio={cardapio} cliente={cliente} onChamarGarcom={() => alertar("garcom")}
        onAbrirProduto={(produto) => setGaveta({ tipo: "produto", produto })} onAdicionarRapido={(p) => adicionar(paraItem(p))} />
      <BarraPedido quantidade={contarItens(carrinho)} totalCentavos={totalCarrinho(carrinho)}
        onVerPedido={() => setGaveta({ tipo: "carrinho" })} onVerConta={abrirConta} />
      </div>
      <Folha aberta={gaveta?.tipo === "produto"} titulo={gaveta?.tipo === "produto" ? gaveta.produto.nome : ""} onFechar={fechar}>
        {gaveta?.tipo === "produto" && <FolhaProduto key={gaveta.produto.id} produto={gaveta.produto} onAdicionar={adicionar} observacoes={cardapio.restaurante.observacoes} />}
      </Folha>
      <Folha aberta={gaveta?.tipo === "carrinho"} titulo="Seu pedido" onFechar={fechar}>
        <FolhaCarrinho itens={carrinho} enviando={enviando} onEnviar={enviar}
          onAlterarQtd={(chave, qtd) => setCarrinho((c) => alterarQuantidade(c, chave, qtd))} />
      </Folha>
      <Folha aberta={gaveta?.tipo === "conta"} titulo="Conta da mesa" onFechar={fechar}>
        {gaveta?.tipo === "conta" && !gaveta.conta && <CarregandoLista rotulo="Carregando conta" />}
        {gaveta?.tipo === "conta" && gaveta.conta && <FolhaConta conta={gaveta.conta} onPedirConta={() => { fechar(); alertar("conta"); }} />}
      </Folha>
    </>
  );
}
