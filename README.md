# Móveis DIY — MVP (estante baixa)

Plataforma para iniciantes absolutos, pensada para o celular: a pessoa envia foto, desenho ou
descrição e recebe um tutorial simples e seguro, com medidas, plano de corte, materiais,
ferramentas e passo a passo.

> **Protótipo: não use para construir.** Limites de vão, ancoragem, chapa e dimensões ainda não
> foram validados por marceneiro.

## O que é regra do jogo

- A IA **só interpreta** o pedido. Todo cálculo vem do motor determinístico em `src/core`.
- Foto nunca define medida: as dimensões são sempre confirmadas pela pessoa.
- **Todo corte é feito na loja.** Nenhum passo manda a pessoa serrar.
- Só móveis de uso interno. Beliche, berço, móvel suspenso pesado, balanço e qualquer item com
  parte elétrica ficam fora — com recusa clara e alternativa.
- Nenhum projeto é liberado sem **aprovação humana** no painel de revisão.

Detalhes completos em [`AGENTS.md`](./AGENTS.md). Dúvidas de marcenaria em aberto:
[`PENDENCIAS.md`](./PENDENCIAS.md).

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS · SQLite + **Prisma 7** (adapter
`better-sqlite3`) · Zod · Vitest · IA atrás de interface própria com modo simulado.

## Como rodar

```bash
npm install
npm run dev        # http://localhost:3000
```

## Verificações

```bash
npm test           # Vitest (passa mesmo sem testes na Fase 1)
npm run typecheck  # tsc --noEmit
npm run lint
```

## Banco de dados (SQLite + Prisma 7)

```bash
cp .env.example .env      # DATABASE_URL="file:./prisma/dev.db"
npm run db:migrate        # aplica migrations em prisma/migrations
npm run db:studio         # inspeciona as tabelas
```

Verificação manual de que o client conecta (pula no `npm test` normal):

```powershell
$env:DB_SMOKE="1"; npm test -- src/server
```

O Prisma Client é gerado em `src/generated/prisma` (não versionado; `npm install` regenera).
Tabelas: `usuarios`, `pedidos`, `imagens_enviadas`, `respostas_questionario`, `interpretacoes_ia`,
`projetos`, `revisoes`, `validacoes`, `feedbacks_passo`.

## Estado das fases

| Fase | Entrega | Status |
|---|---|---|
| 1 | Estrutura + `AGENTS.md` + pendências | **concluída** |
| 2 | Motor da estante baixa + 37 testes | aguardando aprovação |
| 3 | Questionário + desenho de confirmação | pendente |
| 4 | Tutorial + impressão/PDF | pendente |
| 5 | Envio de imagem + interpretação simulada | pendente |
| 6 | Painel de revisão | pendente |
| 7 | Lições em Markdown | pendente |

Plano detalhado da Fase 2: [`docs/plano-fase-2.md`](./docs/plano-fase-2.md).

## Estrutura

```
src/core/     motor puro (sem Next, sem React, sem banco) — limites em limits.ts
src/app/      interface Next.js
docs/         planos e documentação
```

Briefing oficial (texto): [`PROMPT.md`](./PROMPT.md). O PDF original está em
`Plataforma de móveis DIY para iniciantes.pdf`.
