# Plano — Cardápio Digital

## 1. Visão
Cardápio digital via QR Code na mesa. O cliente vê o cardápio, faz pedidos, chama o garçom e acompanha a conta pelo celular. A cozinha recebe os pedidos em tempo real. O administrador gerencia produtos, preços, fotos e o layout do cardápio.

Produto **comercial** (vendido a restaurantes): o visual precisa ser profissional e fluido, pensado primeiro para o celular.

## 2. Stack proposta
| Camada | Escolha | Motivo |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Funciona direto na Vercel e aceita SSR e PWA |
| Estilo | **Tailwind CSS** + tokens de design próprios | Mantém a consistência e permite trocar de tema (layouts) |
| Animações | **Motion** (Framer Motion) + **Vaul** (bottom sheets) | Telas fluidas com gestos de app nativo |
| Banco + Realtime + Auth | **Supabase** (Postgres) | O plano gratuito atende o começo; o *realtime* serve para a cozinha |
| Fotos | **Supabase Storage** (+ CDN) | Fica no mesmo painel do banco e tem baixo custo. Ver a seção 6 |
| Validação | **Zod** | Valida os dados uma vez e serve ao front e ao back |
| Testes unitários | **Vitest** + Testing Library | Rápidos e servem ao TDD |
| Testes E2E | **Playwright** (viewport mobile) | Garantem que os fluxos reais não quebrem |
| PWA | Manifest + Service Worker | Permite "Instalar app" na tela inicial |

## 3. Decisões de negócio (definidas)
- **Modelo único (SaaS):** um só sistema atende vários restaurantes. Todos os dados levam `restaurant_id` e cada restaurante tem URL própria (`/r/[slug]`).
- **Conta:** uma conta por mesa, mas **cada item registra o celular (e o nome) de quem pediu**. Assim, na cobrança dá para ver o total da mesa e o total de cada pessoa.
- **Status do pedido:** só "pedido realizado". Não há etapas de preparo.
- **Segurança do QR:** o **primeiro pedido de cada mesa precisa ser confirmado** pela cozinha ou pelo garçom. Depois da confirmação, os pedidos seguintes da mesma conta entram direto.
- **Layouts:** o admin tem um **modo apresentação** que mostra todos os layouts com o cardápio real do restaurante. O restaurante escolhe um, e esse passa a ser o que o cliente final vê.
- **Personalização máxima por restaurante** (cada opção liga/desliga no admin): taxa de serviço (%), adicionais pagos, combos, idiomas (PT/EN/ES), observações nos itens, logo, cores e fontes.

## 4. Perfis e telas
### Cliente (`/r/[slug]/mesa/[n]`)
1. Boas-vindas com a logo do restaurante, o nº da mesa vindo do QR e o **nome** do cliente (obrigatório). O celular recebe um identificador próprio.
2. Cardápio com categorias em abas fixas, busca, cards com foto e detalhe do produto em bottom sheet (adicionais e observação).
3. Carrinho e envio do pedido. No primeiro pedido da mesa aparece "aguardando confirmação".
4. Botão **Chamar garçom**.
5. **Conta**: abas "Meus itens" e "Mesa toda", com total, taxa de serviço e o botão **Pedir a conta**.

### Cozinha (`/r/[slug]/cozinha`)
- Lista de pedidos em tempo real (mesa, nome, itens, observações e tempo decorrido), com alerta sonoro para pedido novo.
- Botão para confirmar o 1º pedido de cada mesa.
- **Chamadas de garçom e pedidos de conta** aparecem numa **faixa discreta no topo** (sem som alto e sem tapar a tela) e são dispensadas com um toque.

### Garçom (`/r/[slug]/garcom`), no celular dele
- Lista de chamadas e de pedidos de conta, com vibração e notificação.
- Confirmação do 1º pedido da mesa.
- Visão da conta de cada mesa, separada por pessoa, para a cobrança.

### Administrador (`/r/[slug]/admin`)
- Login.
- **Marca:** logo, cores e fontes.
- CRUD de categorias, produtos, adicionais e combos, com preço, foto e disponível/esgotado.
- Upload de foto com compressão automática no navegador (WebP, ~1200px).
- **Modo apresentação dos layouts** e escolha do tema.
- Configurações (as opções que ligam e desligam).
- Geração dos QR Codes por mesa (PDF para imprimir).
- Fechamento da conta da mesa.

## 5. Modelo de dados (inicial)
- `restaurants` (id, nome, slug, tema, logo_url, cores, config jsonb): as opções ligáveis ficam em `config`
- `tables` (id, restaurant_id, numero)
- `categories` (id, restaurant_id, nome, ordem)
- `products` (id, restaurant_id, category_id, nome, descricao, preco_centavos, foto_url, ativo)
- `addons` (id, product_id, nome, preco_centavos)
- `tabs` (id, table_id, aberta_em, fechada_em, confirmada): é a conta da mesa
- `guests` (id, tab_id, device_id, nome): uma pessoa ou celular dentro da conta
- `orders` (id, tab_id, guest_id, criado_em)
- `order_items` (id, order_id, product_id, qtd, preco_unit_centavos, addons jsonb, obs)
- `alerts` (id, tab_id, guest_id, tipo: garcom|conta, atendido_em, criado_em)

> Preços sempre em **centavos (inteiro)**, para evitar erros de arredondamento.

## 6. Fases (cada fase só termina com todos os testes verdes)
- ✅ **Fase 0. Fundação:** Next.js, Tailwind, Vitest, Playwright, CI no GitHub Actions e deploy.
- ✅ **Fase 1. Domínio puro (TDD):** carrinho, adicionais, conta por pessoa e por mesa, taxa de serviço e moeda.
- ✅ **Fase 2. Design system:** tokens, tipografia, componentes base e o 1º tema.
- ✅ **Fase 3. Cliente:** QR → nome → cardápio → carrinho → pedido → conta.
- ✅ **Fase 4. Cozinha:** pedidos em tempo real, confirmação do 1º pedido e faixa de alertas.
- ✅ **Fase 5. Garçom:** painel no celular e notificações.
- ✅ **Fase 6. Admin:** marca, produtos, fotos, configurações e QR Codes.
- ✅ **Fase 7. Temas:** 3 layouts e o modo apresentação.
- ✅ **Fase 8. PWA + polimento:** instalação, idiomas, acessibilidade e performance (Lighthouse ≥ 90).
- ✅ **Fase 9. Venda por assinatura:** login único com escolha de área, um admin por restaurante, áreas por pessoa e painel do dono (restaurantes, mensalidade e bloqueio).
- ✅ **Fase 10. Pronto para vender:** senhas (trocar, criar a própria no 1º login, esqueci minha senha, senha nova gerada pelo admin ou pelo dono), combos e separação entre cozinha e garçom também no banco. Falta só configurar um SMTP próprio no Supabase para o e-mail de "esqueci minha senha" chegar aos clientes.
- ✅ **Marca Zero Espera:** app da equipe, site de vendas em `/` e fim das demos (detalhes no fim deste arquivo).
- ✅ **Fase 11. Caixa:** tela de cobrança das mesas com impressão em impressora térmica (detalhes abaixo). Ainda falta: desconto e cancelamento de item.

### Observações da Fase 8
- Idiomas: botões, avisos e textos do app mudam (PT/EN/ES). Nomes e descrições dos pratos ficam como o restaurante escreveu.
- Lighthouse (celular, build de produção): performance 92–94, acessibilidade 100, boas práticas 100, SEO 100.
- Acessibilidade é testada no E2E com axe (falha com problema grave ou crítico).

### Fase 9: acessos e mensalidade
- **Endereços:** `/equipe/entrar` (login) → `/equipe` (escolha da área; se só houver uma, entra direto) → `/r/[slug]/admin`, `/cozinha` ou `/garcom`. O dono usa `/plataforma`.
- **Equipe:** cada restaurante tem **um só administrador**, que entra em tudo. Ele marca, para cada e-mail, as áreas liberadas: cozinha, garçom ou as duas.
- **Dono da plataforma:** fica na tabela `donos` (preenchida à mão no SQL Editor). Ele cria restaurantes junto com o admin, registra pagamentos (+1 mês) e bloqueia ou desbloqueia.
- **Mensalidade** (`src/domain/assinatura.ts`): o admin vê aviso nos 5 dias antes do vencimento e nos 5 dias de atraso. Depois disso, ou quando o dono bloqueia, o cardápio sai do ar para os clientes e as telas da equipe ficam suspensas. Restaurante sem data de vencimento é cortesia.
- **Ainda manual:** a cobrança em si (Pix ou cartão). O dono registra o pagamento no painel. A cobrança automática (Asaas, Mercado Pago ou Stripe) fica para uma próxima fase.

### Fase 10: senhas
- **1º login:** quem recebeu senha provisória cai em `/equipe/senha` e escolhe a própria senha (mínimo de 8 caracteres, com letras e números).
- **Trocar senha:** pelo link "Trocar senha" na tela de escolha de área.
- **Esqueci minha senha** (`/equipe/esqueci`): o Supabase manda um link que passa por `/auth/confirmar` e leva a criar a senha nova.
  - ⚠️ O e-mail padrão do Supabase só entrega para a própria equipe do projeto (cerca de 2 por hora) e, no plano grátis, não deixa mudar o texto (fica em inglês). O link (`?code=`) também só funciona no mesmo navegador em que a pessoa pediu.
  - **Com um SMTP próprio** (ex.: Resend), basta trocar o modelo do e-mail de recuperação para `{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=recovery`. Assim o link funciona em qualquer navegador e o código já aceita esse formato.
- **Senha nova gerada:** o admin gera para alguém da equipe dele, e o dono gera para o admin de um restaurante. Por segurança, o admin não gera senha para quem também tem acesso em outro restaurante.

### Fase 10: combos e áreas no banco
- **Combo** (`src/domain/combo.ts`): é um produto com adicionais que têm **grupo** (ex.: "Bebida"). O cliente escolhe **exatamente 1** opção de cada grupo, e cada opção pode ter preço extra (ex.: Limonada +R$ 2). Adicionais sem grupo continuam opcionais. A cozinha e a conta mostram "Bebida: Limonada".
- **Admin:** no editor do produto, cada adicional tem o campo "Grupo do combo (opcional)".
- **Sabores** (`src/domain/sabores.ts`, migração 0012): seção própria no editor do produto. Por padrão todos os sabores custam o preço do produto; com "Preço diferente por sabor", cada um tem o seu (o menor vira o preço do produto e os outros guardam a diferença). O admin escolhe quantos sabores o cliente pode pedir (1 ou mais); com vários, cobra o sabor mais caro. Sabor esgotado aparece riscado e não pode ser escolhido. A cozinha e a conta mostram "Sabor: Laranja".
- **Áreas no banco** (`0011`): só quem tem cozinha conclui pedidos; só quem tem garçom vê as mesas abertas, a conta e fecha a mesa. O admin entra em tudo. A equipe não altera pedidos, contas e alertas direto nas tabelas, só pelas funções.

### Fase 11: caixa e impressoras térmicas
- **Endereço:** `/r/[slug]/caixa`. É uma área nova (`caixa`) que o admin libera por e-mail, como a cozinha e o garçom. Funciona no computador do balcão, no tablet e no celular.
- **Cobrança** (`src/domain/caixa.ts`):
  - lista das mesas abertas; a conta abre com o total por pessoa, o serviço e o total;
  - o pagamento pode ser em partes, por pessoa ou dividido igualmente (÷ N), em dinheiro, Pix, débito ou crédito;
  - no dinheiro, "Dinheiro recebido" calcula o troco; nenhuma forma passa do que falta pagar;
  - o botão "Fechar mesa" aparece quando falta R$ 0,00.
- **Fechamento do dia:** total por forma de pagamento, mesas atendidas e ticket médio (no horário de Brasília). Pode ser impresso.
- **Banco** (`0014_caixa.sql`):
  - a tabela `pagamentos` só é acessada pelas funções `caixa_mesa`, `registrar_pagamento` e `pagamentos_do_dia`, que checam a área `caixa`;
  - o garçom e o caixa veem as mesas abertas e fecham a mesa;
  - os testes ficam em `supabase/testes/caixa.sql`.
- **Impressão** (`src/domain/cupom.ts`, `cupons.ts`, `escpos.ts` e `src/lib/impressora/`). Cada aparelho guarda a própria impressora; cozinha e caixa ficam separados.
  1. **Janela de impressão** (padrão): uma página de cupom de 58 ou 80 mm. Funciona com qualquer impressora instalada no computador.
  2. **ESC/POS direto, sem janela** (Chrome ou Edge; no Android, Chrome):
     - cabo USB pela porta serial (Web Serial);
     - cabo USB direto (WebUSB);
     - Bluetooth BLE (Web Bluetooth).
     Depois de conectada uma vez, a impressora reconecta sozinha. Corta o papel e abre a gaveta de dinheiro.
  - **Cozinha:** botão "Imprimir" em cada pedido. A opção "Imprimir sozinho cada pedido confirmado" imprime a comanda (o 1º pedido da mesa só sai depois de confirmado).
  - **Caixa:**
    - "Imprimir conta" (conferência, com pagamentos e troco) e "Imprimir fechamento";
    - opção de imprimir a conta ao fechar a mesa;
    - opção de abrir a gaveta ao receber em dinheiro.
  - A impressão pela janela usa um iframe escondido. Ele só sai da página depois que o `print()` termina: tirá-lo no `afterprint` travava os toques na tela. Há um teste E2E que toca na tela depois de imprimir.
  - Os textos saem sem acento (Acai, Pao) para funcionar em qualquer tabela de caracteres das térmicas.
  - Dica para imprimir sem janela pela opção 1: abrir o Chrome com `--kiosk-printing` e escolher a térmica como impressora padrão.
  - ⚠️ O cupom é **não fiscal** ("conferência de conta"). A NFC-e exige um emissor fiscal autorizado e fica para outra fase.
- **Fica para depois:**
  - desconto e cancelamento de item, com motivo;
  - impressora de rede (IP, porta 9100), que precisa de um programa ponte no computador do restaurante.

### Telas no computador e no celular
- **Regra:** as telas da equipe funcionam de 320 px a 1920 px. O ponto de virada para o layout de computador é `lg` (1024 px, `useTelaGrande`).
- **Caixa:** no computador, a lista de mesas fica à esquerda e a conta, o fechamento e a impressora ficam num painel à direita. No celular, abrem numa gaveta.
- **Garçom:** três colunas (chamados, confirmações e mesas abertas).
- **Admin:** abas com tamanho próprio e categorias do cardápio em duas colunas.
- **Plataforma:** lista de restaurantes e "novo restaurante" lado a lado.
- **Janelas** (editar produto e outras): centralizadas no computador e subindo de baixo no celular.
- **Testes:** `tests/e2e/desktop.spec.ts` (projeto `desktop`, 1366×768) confere o layout, a rolagem lateral de 320 a 1920 px e a acessibilidade. Os outros testes rodam nos projetos de celular.

### QR Codes das mesas
- **Formato:** um cartão A6 (105 × 148 mm, o "10 × 15") por mesa, uma mesa por folha. A página `/r/[slug]/admin/qrcodes` define o papel como A6 sem margem; na janela de impressão, escolha papel A6 e escala 100%.
- **Cartão:** nome do restaurante, "Mesa N" na cor da marca, QR de 66 mm e a frase "Aponte a câmera…". A faixa e o número da mesa usam a cor da marca, com texto claro ou escuro conforme o contraste.
- **Logo:** se o restaurante tem logo, ela vai no centro do QR (24% do lado, uns 6% da área). Com logo, o QR usa correção de erro alta (H), que recupera até ~30% de dano. Há o botão "Sem a logo" para o caso de uma logo que atrapalhe a leitura.
- **Testes:** `domain/qr.test.ts` (formato, nível de correção, cores), `cartao-qr.test.tsx` e `tests/e2e/qrcode.spec.ts` (cartão de 105 × 148 mm, PDF em A6 com uma página por mesa, logo centralizada).

## 7. Hospedagem
- **Desenvolvimento e demonstrações:** Vercel Hobby (grátis).
- **Primeiro restaurante pagante:** Vercel Pro (US$ 20/mês). A alternativa gratuita com uso comercial permitido é a Cloudflare.

## 8. Banco de dados e fotos: recomendação
**Supabase (banco + storage + realtime + auth em um só lugar).**
- **Grátis:** 500 MB de banco, 1 GB de storage e 5 GB de tráfego por mês. Basta para validar com 1 a 3 restaurantes.
- **Escala:** o plano Pro custa US$ 25/mês e inclui 8 GB de banco, 100 GB de storage, 250 GB de tráfego e transformação de imagens. O código não muda ao trocar de plano.
- **Eficiência:** as fotos são comprimidas no upload (WebP de ~80–150 KB) e servidas por CDN com cache longo.
- **Saída futura:** se o tráfego de imagens ficar caro, migrar só as fotos para o **Cloudflare R2** (tráfego de saída gratuito). O código acessa as fotos por uma camada própria (`lib/storage`), então a troca afeta 1 arquivo.

⚠️ **Vercel:** o plano *Hobby* (grátis) não permite uso comercial. Para vender, use o **Vercel Pro (US$ 20/mês)**.

## Marca Zero Espera
- [x] App instalado = "Zero Espera" (equipe): abre em /equipe (login → escolha de área). A mesa mantém o app do cliente.
- [x] Logo, cores e fontes (DM Sans, Oswald) nas telas da equipe; o cardápio do cliente segue o tema de cada restaurante.
- [x] Site de vendas em `/` (public/site.html) com "Entrar"; atalho /demo removido.
