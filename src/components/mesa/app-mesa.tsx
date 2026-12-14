"use client";

import { useCallback, useEffect, useState } from "react";
import { adicionarItem, alterarQuantidade, contarItens, totalCarrinho } from "@/domain/carrinho";
import type { ItemCarrinho, Produto } from "@/domain/tipos";
import type { Cardapio, ContaMesa } from "@/lib/repositorio/tipos";
import { ProvedorIdioma, TEXTOS, useIdioma } from "@/i18n";
import { buscarConta, criarAlerta, enviarPedido, entrarNaMesa } from "@/app/r/[slug]/mesa/[n]/acoes";
import { Aviso } from "../ui/aviso";
import { useAviso } from "../ui/use-aviso";
import { BarraPedido } from "../ui/barra-pedido";
import { CarregandoLista } from "../ui/carregando-lista";
import { Folha } from "../ui/folha";
import { CardapioMesa } from "./cardapio-mesa";
import { FolhaCarrinho } from "./folha-carrinho";
import { FolhaChamarGarcom } from "./folha-chamar-garcom";
import { FolhaConta } from "./folha-conta";
import { FolhaProduto } from "./folha-produto";
import { SeletorIdioma } from "./seletor-idioma";
import { TelaNome } from "./tela-nome";
import { chaveNome, useDispositivo } from "./use-dispositivo";

type Gaveta = { tipo: "produto"; produto: Produto } | { tipo: "carrinho" } | { tipo: "conta"; conta: ContaMesa | null } | { tipo: "garcom" } | null;

const paraItem = (p: Produto): ItemCarrinho => ({ produtoId: p.id, nome: p.nome, precoCentavos: p.precoCentavos, qtd: 1, adicionais: [] });

export function AppMesa({ cardapio }: { cardapio: Cardapio }) {
  const dispositivo = useDispositivo();
  const { slug } = cardapio.restaurante;
  const acesso = dispositivo ? { slug, mesa: cardapio.mesa, dispositivo } : null;
  const [cliente, setCliente] = useState<string | null>(null);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [gaveta, setGaveta] = useState<Gaveta>(null);
  const [aviso, avisar] = useAviso();
  const [enviando, setEnviando] = useState(false);
  const oferecidos = cardapio.restaurante.idiomas;
  const [idioma, trocarIdioma] = useIdioma(oferecidos);
  const t = TEXTOS[idioma];
  const seletor = <SeletorIdioma oferecidos={oferecidos} atual={idioma} onTrocar={trocarIdioma} />;
  const comIdioma = (conteudo: React.ReactNode) => (
    <ProvedorIdioma idioma={idioma}><div lang={idioma === "pt" ? "pt-BR" : idioma}>{conteudo}</div></ProvedorIdioma>
  );
  const fechar = useCallback(() => setGaveta(null), []);


  async function entrar(nome: string) {
    if (!acesso) return t.aguarde;
    const r = await entrarNaMesa(acesso, nome);
    if (!r.ok) return r.erro;
    localStorage.setItem(chaveNome(slug, cardapio.mesa), nome);
    setCliente(nome);
    return null;
  }

  // Quem já entrou nesta mesa neste celular volta direto para o cardápio,
  // menos no "Ver como cliente" do admin (?novo=1), que mostra a tela do nome.
  useEffect(() => {
    if (!dispositivo || new URLSearchParams(location.search).has("novo")) return;
    const salvo = localStorage.getItem(chaveNome(slug, cardapio.mesa));
    if (!salvo) return;
    entrarNaMesa({ slug, mesa: cardapio.mesa, dispositivo }, salvo).then((r) => r.ok && setCliente(salvo));
  }, [dispositivo, slug, cardapio.mesa]);

  if (!cliente || !acesso) {
    return comIdioma(<TelaNome restaurante={cardapio.restaurante.nome} mesa={cardapio.mesa} pronto={!!acesso} onEntrar={entrar} extra={seletor} />);
  }

  const adicionar = (item: ItemCarrinho) => {
    setCarrinho((c) => adicionarItem(c, item));
    setGaveta(null);
    avisar(t.noPedido(item.nome));
  };

  async function enviar() {
    setEnviando(true);
    const r = await enviarPedido(acesso!, carrinho);
    setEnviando(false);
    if (!r.ok) return avisar(r.erro);
    setCarrinho([]);
    setGaveta(null);
    avisar(r.dados === "realizado" ? t.enviadoCozinha : t.enviadoConfirmar);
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
    avisar(!r.ok ? r.erro : tipo === "garcom" ? t.garcomChamado : t.contaSolicitada);
  }

  return comIdioma(
    <>
      <Aviso mensagem={aviso} />
      <div inert={gaveta !== null}>
      <CardapioMesa cardapio={cardapio} cliente={cliente} extra={seletor}
        onAbrirProduto={(produto) => setGaveta({ tipo: "produto", produto })} onAdicionarRapido={(p) => adicionar(paraItem(p))} />
      <BarraPedido quantidade={contarItens(carrinho)} totalCentavos={totalCarrinho(carrinho)}
        onVerPedido={() => setGaveta({ tipo: "carrinho" })} onVerConta={abrirConta} onChamarGarcom={() => setGaveta({ tipo: "garcom" })} />
      </div>
      <Folha aberta={gaveta?.tipo === "produto"} titulo={gaveta?.tipo === "produto" ? gaveta.produto.nome : ""} onFechar={fechar}>
        {gaveta?.tipo === "produto" && <FolhaProduto key={gaveta.produto.id} produto={gaveta.produto} onAdicionar={adicionar} observacoes={cardapio.restaurante.observacoes}
          produtos={cardapio.produtos} />}
      </Folha>
      <Folha aberta={gaveta?.tipo === "carrinho"} titulo={t.seuPedido} onFechar={fechar}>
        <FolhaCarrinho itens={carrinho} enviando={enviando} onEnviar={enviar}
          onAlterarQtd={(chave, qtd) => setCarrinho((c) => alterarQuantidade(c, chave, qtd))} />
      </Folha>
      <Folha aberta={gaveta?.tipo === "conta"} titulo={t.contaDaMesa} onFechar={fechar}>
        {gaveta?.tipo === "conta" && !gaveta.conta && <CarregandoLista rotulo={t.carregandoConta} />}
        {gaveta?.tipo === "conta" && gaveta.conta && <FolhaConta conta={gaveta.conta} onPedirConta={() => { fechar(); alertar("conta"); }} />}
      </Folha>
      <Folha aberta={gaveta?.tipo === "garcom"} titulo={t.confirmarGarcom} onFechar={fechar}>
        <FolhaChamarGarcom mesa={cardapio.mesa} onCancelar={fechar} onChamar={() => { fechar(); alertar("garcom"); }} />
      </Folha>
    </>
  );
}
