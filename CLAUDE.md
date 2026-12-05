@AGENTS.md

# Cardápio Digital

- Siga **regras.md** (TDD, código pequeno, mobile primeiro). O escopo e as fases estão em **plano.md**.
- Antes de cada commit: `npm run lint && npm run typecheck && npm test && npm run e2e`.
- Regra de negócio fica em `src/domain/` (funções puras, com teste ao lado). A UI não calcula nada.
