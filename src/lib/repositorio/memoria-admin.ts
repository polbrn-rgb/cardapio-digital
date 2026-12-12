import { AREAS_EQUIPE } from "@/domain/acesso";
import type { Produto } from "@/domain/tipos";
import { idiomasValidos } from "@/domain/idioma";
import { PRECO_MAXIMO } from "@/domain/preco";
import { podePostar, statusAtivos, validarLegenda } from "@/domain/status";
import { TEMAS } from "@/themes";
import { EU_DEMO, ID_RESTAURANTE_DEMO, SLUG_DEMO, type Estado } from "./estado-memoria";
import type { ProdutoEditado, RepositorioAdmin } from "./tipos-admin";

const exigir = (ok: boolean, erro: string) => { if (!ok) throw new Error(erro); };
const entre = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
const tamanho = (texto: string | undefined, min: number, max: number) => entre((texto ?? "").trim().length, min, max);

function validarProduto(estado: Estado, p: ProdutoEditado) {
  exigir(tamanho(p.nome, 1, 80), "Nome do produto inválido.");
  exigir(entre(p.precoCentavos, 0, PRECO_MAXIMO), "Preço inválido.");
  exigir(estado.loja.categorias.some((c) => c.id === p.categoriaId), "Categoria inválida.");
  exigir(p.adicionais.filter((a) => !a.sabor).length <= 20, "No máximo 20 adicionais.");
  const sabores = p.adicionais.filter((a) => a.sabor).length;
  exigir(sabores <= 20, "No máximo 20 sabores.");
  exigir(entre(p.maxSabores ?? 1, 1, Math.max(sabores, 1)), "Quantidade de sabores inválida.");
  p.adicionais.forEach((a) => exigir(tamanho(a.nome, 1, 40) && entre(a.precoCentavos, 0, 1_000_000), "Adicional inválido."));
  p.adicionais.forEach((a) => exigir((a.grupo ?? "").trim().length <= 30, "Nome do grupo muito longo (até 30 letras)."));
}

function montarProduto(estado: Estado, id: string, p: ProdutoEditado, antigo?: Produto): Produto {
  const adicionais = p.adicionais.map((a) => ({
    id: a.id && antigo?.adicionais?.some((x) => x.id === a.id) ? a.id : estado.novoId("ad"),
    nome: a.nome.trim(), precoCentavos: a.precoCentavos, ...(a.grupo?.trim() && !a.sabor && { grupo: a.grupo.trim() }),
    ...(a.sabor && { sabor: true }), ...(a.sabor && a.esgotado && { esgotado: true }),
  }));
  return {
    id, categoriaId: p.categoriaId, nome: p.nome.trim(), descricao: p.descricao?.trim().slice(0, 300) || undefined,
    precoCentavos: p.precoCentavos, fotoUrl: p.fotoUrl, ativo: p.ativo, adicionais,
    ...((p.maxSabores ?? 1) > 1 && { maxSabores: p.maxSabores }),
  };
}

/** Admin da versão em memória. Segue as regras de supabase/migrations/0006. */
export function criarAdminMemoria(estado: Estado): RepositorioAdmin {
  const { loja } = estado;
  const doDemo = (slug: string) => exigir(slug === SLUG_DEMO, "Sem permissão.");
  return {
    async dadosAdmin(slug) {
      doDemo(slug);
      const { marca, categorias, produtos, mesas, equipe } = loja;
      return structuredClone({ restauranteId: ID_RESTAURANTE_DEMO, slug, marca, categorias, produtos, mesas, equipe, status: statusAtivos(loja.status, new Date()) });
    },
    async salvarCategoria(slug, id, nome) {
      doDemo(slug);
      exigir(tamanho(nome, 1, 40), "Nome da categoria inválido.");
      if (!id) {
        const nova = { id: estado.novoId("c"), nome: nome.trim() };
        loja.categorias.push(nova);
        return nova.id;
      }
      const categoria = loja.categorias.find((c) => c.id === id);
      exigir(Boolean(categoria), "Categoria não encontrada.");
      categoria!.nome = nome.trim();
      return id;
    },
    async excluirCategoria(id) {
      exigir(!loja.produtos.some((p) => p.categoriaId === id), "Categoria tem produtos. Mova ou exclua os produtos antes.");
      loja.categorias = loja.categorias.filter((c) => c.id !== id);
    },
    async salvarProduto(slug, p) {
      doDemo(slug);
      validarProduto(estado, p);
      const i = p.id ? loja.produtos.findIndex((x) => x.id === p.id) : -1;
      exigir(!p.id || i >= 0, "Produto não encontrado.");
      const produto = montarProduto(estado, p.id ?? estado.novoId("p"), p, loja.produtos[i]);
      if (i >= 0) loja.produtos[i] = produto;
      else loja.produtos.push(produto);
      return produto.id;
    },
    async excluirProduto(id) {
      loja.produtos = loja.produtos.filter((p) => p.id !== id);
    },
    async salvarMarca(slug, marca) {
      doDemo(slug);
      exigir(tamanho(marca.nome, 1, 60), "Nome inválido.");
      exigir(marca.config.taxaServico >= 0 && marca.config.taxaServico <= 30, "A taxa de serviço deve ficar entre 0% e 30%.");
      exigir(marca.tema in TEMAS, "Layout inválido.");
      exigir(!marca.corDestaque || /^#[0-9a-f]{6}$/i.test(marca.corDestaque), "Cor inválida.");
      loja.marca = { ...structuredClone(marca), nome: marca.nome.trim() };
      loja.marca.config.idiomas = idiomasValidos(marca.config.idiomas);
    },
    async definirMesas(slug, total) {
      doDemo(slug);
      exigir(entre(total, 1, 300), "Escolha entre 1 e 300 mesas.");
      const usadas = [...estado.contas.keys(), ...estado.pedidos.map((p) => p.conta.mesa)].filter((m) => m > total);
      if (usadas.length) throw new Error(`A mesa ${Math.min(...usadas)} já tem histórico de pedidos e não pode ser removida.`);
      loja.mesas = total;
    },
    async adicionarMembro(slug, usuario, areas) {
      doDemo(slug);
      exigir(areas.length > 0 && areas.every((a) => AREAS_EQUIPE.includes(a)), "Marque pelo menos uma área: cozinha ou garçom.");
      exigir(usuario.id !== EU_DEMO.userId, "Você não pode mudar o próprio acesso.");
      const membro = { userId: usuario.id, email: usuario.email, papel: "equipe" as const, areas: AREAS_EQUIPE.filter((a) => areas.includes(a)) };
      loja.equipe = [...loja.equipe.filter((m) => m.userId !== usuario.id), membro];
    },
    async removerMembro(slug, userId) {
      doDemo(slug);
      exigir(userId !== EU_DEMO.userId, "Você não pode remover a si mesmo.");
      loja.equipe = loja.equipe.filter((m) => m.userId !== userId);
    },
    async postarStatus(slug, { fotoUrl, legenda }) {
      doDemo(slug);
      exigir(/^(https:\/\/|data:image\/)/.test(fotoUrl), "Foto inválida.");
      const l = validarLegenda(legenda ?? "");
      if (!l.ok) throw new Error(l.erro);
      loja.status = statusAtivos(loja.status, new Date()); // limpa as vencidas
      exigir(podePostar(loja.status), "O status já tem 5 fotos. Remova uma antes de postar outra.");
      loja.status.push({ id: estado.novoId("st"), fotoUrl, legenda: l.legenda, criadoEm: new Date().toISOString() });
    },
    async removerStatus(id) {
      loja.status = loja.status.filter((s) => s.id !== id);
    },
    async enviarFoto(_restauranteId, foto) {
      const base64 = Buffer.from(await foto.arrayBuffer()).toString("base64");
      return `data:${foto.type || "image/webp"};base64,${base64}`;
    },
  };
}
