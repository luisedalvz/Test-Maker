# AGENTS.md — regras do projeto

Plataforma de móveis DIY para iniciantes absolutos, uso no celular.
MVP: **somente o móvel "estante baixa"**, de ponta a ponta, mas a arquitetura precisa aceitar
prateleira, nicho, banco e mesa lateral depois **sem reescrever o motor**.

Este arquivo é contrato. Se algo aqui conflitar com um pedido pontual, **pergunte antes de violar**.

---

## 1. Regras inegociáveis (valem para código, texto, UI e PDF)

1. **A IA só interpreta.** Ela identifica categoria, estrutura e dúvidas. Ela **nunca** calcula
   corte, carga, vão, quantidade de parafuso, preço ou tempo.
2. **Todo cálculo sai do motor determinístico** em `src/core`, em funções puras, cobertas por testes.
3. **Foto não define medida.** Dimensões sempre confirmadas pela pessoa. Sugestão de medida aparece
   como **"a confirmar"**, nunca como fato.
4. **Todo corte é feito na loja.** Nenhum passo, texto ou ilustração manda a pessoa serrar.
5. **Somente móveis de uso interno.**
6. **Fora do escopo, recusar com clareza e sugerir alternativa:** beliche, berço, móvel suspenso
   pesado, balanço e qualquer item com parte elétrica.
7. **Nenhum projeto chega ao usuário sem aprovação humana** no painel de revisão.
8. **Limites de carga, vão, ancoragem, chapa e dimensões são provisórios** até validação por
   marceneiro. Todos vivem em **um único arquivo** (`src/core/limits.ts`) com `validado: false`.
9. **Nunca inventar regra de marcenaria.** Se faltar regra: perguntar e registrar em `PENDENCIAS.md`.
10. **Enquanto houver item não validado, a interface e o PDF exibem
    "Protótipo: não use para construir".** O selo só some quando **limites, ferragens, fixações e
    passos** estiverem validados, com registro de **quem validou e quando**, para a versão atual
    do modelo.
11. **Não atualizar dependências nem apagar arquivos sem aprovação do gestor.**

## 2. Arquitetura (não negociável)

- `src/core/` = motor puro: sem Next.js, sem React, sem Prisma, sem `fetch`, sem `Date.now()`,
  sem `Math.random()`. Entradas e saídas são dados serializáveis.
- Cada móvel é um **modelo paramétrico** registrado (`FurnitureModel`): schema Zod + `gerar()` puro.
  A estante baixa é o primeiro. Adicionar outro móvel = novo arquivo + registro, nada mais.
- **Unidades:** cálculo em **milímetros inteiros**. Centímetros só na exibição, 1 decimal.
  Nenhum arredondamento antes do resultado final.
- **Nomes distintos, sem ambiguidade:**
  - `vaoHorizontalMm` = distância entre os apoios que a peça vence (limite de carga).
  - `alturaLivreMm` = espaço vertical entre duas prateleiras.
  - `profundidadeEstruturaMm` = profundidade das laterais/prateleiras.
  - `profundidadeTotalMm` = estrutura + fundo aplicado na traseira.
- **Domínio em português** (`larguraMm`, `vaoHorizontalMm`); infraestrutura em inglês
  (`use client`, nomes de libs).
- Motor devolve **resultado como dado**: `ok`, `recusado` ou `precisa_revisao`, com `motivo` e
  `alternativas`. Nunca `throw` para regra de negócio.
- **Versão do projeto** = `modelo@versao` + hash das **entradas + limites aplicados**.
  Mudança de medida/corte/ferragem/limite/ordem ⇒ bump de versão ⇒ validações voltam a pendente.

## 3. Fases e protocolo de trabalho

Fases: (1) estrutura + regras, (2) motor da estante + testes, (3) questionário + desenho de
confirmação, (4) tutorial + impressão, (5) envio de imagem + interpretação simulada,
(6) painel de revisão, (7) lições.

Em cada fase: **mostrar plano → implementar → rodar testes → dizer como testar → parar e esperar
aprovação**. Não começar a fase seguinte por conta própria. Não escrever código antes do "ok".

## 4. Stack aprovada

Next.js (App Router) + TypeScript + Tailwind CSS; SQLite + Prisma 7 (driver adapter
`better-sqlite3`); Zod para entrada e resposta da IA; Vitest. IA atrás de interface própria com
**modo simulado** funcionando sem chave. Chaves só em variáveis de ambiente.
O banco **não** é usado pelo motor: ele guarda pedidos, projetos gerados, revisões e validações.

## 5. Privacidade e segurança

- Validar tipo e tamanho de arquivo enviado antes de gravar.
- Permitir apagar fotos e dados (LGPD), com exclusão real do arquivo.
- Painel de revisão autenticado.
- Uso previsto para maiores de 18 anos (forma de verificação depende de revisão jurídica).
- Nunca commitar `.env`, banco local ou uploads.

## 6. Definição de pronto (por fase)

- `npm test` verde e `npm run typecheck` sem erro.
- Nenhum cálculo de móvel fora de `src/core`.
- Nenhuma regra nova sem entrada em `limits.ts` (não validada) e em `PENDENCIAS.md`.
- Selo de protótipo visível onde houver projeto.

<!-- As seções abaixo são geradas e recriadas pelo Next.js (`next dev`). Não remover. -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
