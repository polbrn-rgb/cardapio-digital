# Regras do Projeto

## 1. TDD obrigatório
1. **Vermelho:** escrever primeiro o teste que falha.
2. **Verde:** escrever o mínimo de código que faz o teste passar.
3. **Refatorar:** melhorar o código mantendo os testes verdes.
- Nenhuma função de regra de negócio entra sem teste.
- Todo bug corrigido ganha um teste que o reproduz antes da correção.
- `npm test` e `npm run e2e` precisam passar antes de cada commit e no CI. PR com teste vermelho não é mergeado.

## 2. Código pequeno
- **Uma função = uma responsabilidade.** Ideal até ~30 linhas.
- **Um arquivo = um assunto.** Limite de ~150 linhas; se passar disso, dividir.
- Componentes de UI não têm regra de negócio. Ela fica em `src/domain/` (funções puras e testáveis).
- Acesso a banco e storage fica só em `src/lib/` (camada isolada e fácil de trocar).
- Sem duplicação: na segunda repetição, extrair.

## 3. Estrutura de pastas
```
src/
  app/            # rotas (cliente, cozinha, admin)
  components/     # UI reutilizável (sem regra de negócio)
  domain/         # regras puras: carrinho, conta, pedido, moeda
  lib/            # supabase, storage, auth
  themes/         # tokens dos layouts do cardápio
tests/e2e/        # Playwright
```
O teste unitário fica ao lado do arquivo: `carrinho.ts` + `carrinho.test.ts`.

## 4. Mobile primeiro (sempre)
- Desenhar e testar primeiro em 375×667 (celular pequeno) e depois ampliar.
- Áreas de toque com no mínimo 44×44 px. Ações principais ficam ao alcance do polegar (parte inferior da tela).
- O E2E roda com viewport de celular (iPhone e Android).
- Performance: imagens lazy em WebP e LCP < 2,5 s em 4G.

## 5. Design (nível profissional)
- Nada de "grade de caixinhas genéricas". Usar fotos grandes, hierarquia tipográfica clara, espaço em branco e cantos e sombras sutis.
- Movimento com propósito: transições curtas (150–300 ms), bottom sheets com gesto e feedback ao adicionar item.
- Cores, fontes e espaçamentos vêm só dos **tokens do tema**, nunca valores soltos.
- Acessibilidade: contraste AA, `aria-label` em ícones e respeito a `prefers-reduced-motion`.

## 6. Dados e segurança
- Dinheiro sempre em centavos (inteiro).
- Toda entrada é validada com Zod (cliente e servidor).
- Supabase com **RLS** ativado: o cliente só vê a própria mesa e sessão, a cozinha só vê pedidos e o admin edita produtos.
- Segredos só em variáveis de ambiente, nunca no repositório.

## 7. Git
- Branch `main` sempre estável e com deploy automático.
- Cada funcionalidade em uma branch `feat/...`, com PR e CI verde antes do merge.
- Commits pequenos, em português e no imperativo: `adiciona cálculo do total da conta`.
