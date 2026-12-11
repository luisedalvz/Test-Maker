# PENDENCIAS.md

Dúvidas de marcenaria, produto e jurídico que **não podem ser respondidas por suposição**.
Regra do projeto: se a resposta não está no briefing nem validada por marceneiro, o motor **não
inventa** — ele registra aqui e trata o caso como "a confirmar" + revisão humana.

**Como fechar um item:** preencher `Resposta`, `Quem respondeu` e `Data`, e atualizar
`src/core/limits.ts` (valor + validação). Depois rodar os testes do motor.

Legenda de impacto: **B** = bloqueia código, **T** = bloqueia texto/tutorial, **V** = bloqueia
validação final (selo).

| ID | Tema | Pergunta | Impacto | Status |
|---|---|---|---|---|
| P-01 | Carga | Qual o peso máximo por prateleira (kg) para MDF 18 mm nesse modelo? | B (motor) | Aberta |
| P-02 | Ancoragem | A regra "crianças/pets ⇒ ancoragem obrigatória" vale sempre ou só quando a criança alcança o móvel? | B | Aberta |
| P-03 | Profundidade | A profundidade informada é da estrutura ou total? O fundo vai aplicado por fora (total 256 mm no caso de teste) ou embutido? | B | Aberta |
| P-04 | Altura livre | Existe altura livre mínima/máxima entre prateleiras? Hoje não há regra. | B | Aberta |
| P-05 | Vão horizontal | O limite de 600 mm foi declarado só para livros. Vale para outros usos (decoração, eletrônicos)? Aplicamos a todos por precaução. | B | Aberta |
| P-06 | Ferragens | Tipo, bitola, comprimento, posição e pré-furação dos parafusos; quantos por união. | B + V | Aberta |
| P-07 | Fixação na parede | Bucha por tipo de parede (alvenaria, drywall, concreto), quantidade de pontos e posição. | B + V | Aberta |
| P-08 | Espessura | Validar: no MVP só entra MDF **nominal 18 mm**; 15 e 25 mm estão bloqueados. A espessura **real medida** (ex.: 17 mm) pode ser usada, dentro da faixa proposta de 16 a 19 mm inteiros. Confirmar a espessura real usual no Brasil e como medir na loja. | B | Aberta |
| P-09 | Corte na loja | Tolerância de corte, desconto por peça, custo do corte e quem aplica fita de borda. | B | Aberta |
| P-10 | Tempo e custo | De onde vêm as tabelas de tempo e de preço (referência, data, região)? | T | Aberta |
| P-11 | Chapa | Tamanho real da chapa na loja (proposta: 2750 × 1850 mm) e disponibilidade de MDF 6 mm. | B | Aberta |
| P-12 | Dimensões | Validar as faixas propostas: largura 300–1200, altura 200–1200, profundidade 150–400 mm. | B | Aberta |
| P-13 | Passos | Validar o passo a passo e a ordem de montagem da estante baixa. | T + V | Aberta |
| P-14 | Fundo | Fundo pregado, parafusado ou em canaleta? Recuo e quantidade de fixações. | B + V | Aberta |
| P-15 | Vão grande | Alternativa "montante central" para vão > 600 mm: peças, cortes e passos (não implementado no MVP). | T | Aberta |
| P-16 | Acabamento | O que recomendar: fita de borda, lixa, pintura? Qual produto e em que ordem, sem inventar química. | T | Aberta |
| P-17 | Revisão humana | Quem é o revisor, como se autentica e qual o prazo de resposta. | B (Fase 6) | Aberta |
| P-18 | LGPD | Prazo de retenção das fotos, base legal, exclusão de dados e do arquivo físico. | B (Fase 5/6) | Aberta |
| P-19 | Idade | Como verificar maioridade (depende de revisão jurídica). | B (Fase 3) | Aberta |
| P-20 | Faixa de espessura real | Validar a faixa proposta de espessura real medida (**16 a 19 mm inteiros**, inclusive) e o que fazer fora dela (hoje: recusar e pedir nova medição). | B | Aberta |
| P-21 | Chapas 15/25 mm | Liberar projeto com MDF nominal de 15 mm e de 25 mm (hoje bloqueados, ver `limits.ts`). | B | Aberta |
| P-22 | Espessura com decimais | Aceitar espessura real com decimal (ex.: 17,5 mm)? Hoje o MVP só aceita **mm inteiros**, porque o cálculo é inteiro e 17,5 viraria 17 ou 18 (perda de precisão). Definir se o motor arredonda, recusa ou passa a calcular em décimos de mm. | B | Aberta |

## Notas de origem

- **P-01:** o briefing pede peso aproximado no questionário, mas não define limite. Decisão do
  gestor (2026-12-10): o motor **não** valida carga; exibe o peso como "a confirmar" e manda para
  revisão humana. Nenhuma função de cálculo recebe peso.
- **P-02:** regra acrescentada pelo gestor em 2026-12-10, **não consta no briefing**. Está em
  `limits.ts` com `origem: "gestor"` e `validado: false`.
- **P-03:** o caso de teste fixa laterais de 90 × 25 e fundo de 60 × 90, o que indica fundo aplicado
  na face traseira (por fora). Total = 250 + 6 = **256 mm**. Confirmar antes de fechar o plano de corte.
- **P-11 / P-12:** valores **propostos pelo desenvolvimento**, marcados `origem: "proposta"` e
  `validado: false`. Não são regra de marcenaria, são limites de sanidade de entrada.
- **P-08 / P-20 / P-21:** decisão do gestor em 2026-12-10 — no MVP só MDF **nominal 18 mm**;
  nominal 15 e 25 mm bloqueados até validação. A espessura **real medida** é aceita na faixa
  proposta de **16 a 19 mm inteiros** e o projeto recalculado com ela. Fora da faixa: recusa.
  Tudo em `src/core/limits.ts` (`ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA`, `ESPESSURA_REAL_MEDIDA`).
- **P-22:** espessura com decimal (17,5 mm) é recusada hoje com motivo próprio. O cálculo é em mm
  inteiros; aceitar decimal exige decidir arredondamento ou mudar a unidade interna.
- **P-06:** a **quantidade** de parafusos por peça horizontal (4) foi centralizada em
  `limits.ts` (`FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL`), ainda não validada. Tipo, bitola,
  comprimento e pré-furação continuam abertos.
