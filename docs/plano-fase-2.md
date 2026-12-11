# Plano da Fase 2 — motor da estante baixa + testes

Status: **implementada, aguardando aprovação**. Fase 1 entrega só a estrutura; nenhum cálculo existia antes desta fase.

## Condições registradas pelo gestor (obrigatórias)

1. **Hash da versão** deve incluir **as entradas do usuário** e **os limites aplicados**.
   Duas pessoas com a mesma medida, mas com um limite diferente, têm versões diferentes.
2. **Todos os testes listados por nome**, incluindo a conferência de **soma das peças contra o
   plano de corte**.
3. **Tamanho de chapa e faixas de dimensão não podem ser inventados**: ficam como **proposta**,
   com `validado: false`, em `src/core/limits.ts` e registrados em `PENDENCIAS.md` (P-11, P-12).
4. **Somente MDF nominal de 18 mm** no MVP. Nominal 15 e 25 mm ficam **bloqueados** até validação
   de marceneiro (P-21).
5. **Espessura real medida** (ex.: 17 mm) é aceita em **mm inteiros** na faixa proposta de 16 a
   19 mm e o projeto é recalculado com ela; fora da faixa, recusa com motivo (P-08, P-20, P-22).
6. **Quantidade de parafusos por peça** vem de `limits.ts`
   (`FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL`), nunca de número solto no código.
7. **Peso informado não aprova nada**: o resultado é `precisa_revisao` e o peso aparece como
   "a confirmar" (P-01).

## Arquivos da Fase 2

| Arquivo | Papel |
|---|---|
| `src/core/types.ts` | tipos do domínio: `Dim`, `Peca`, `AlturaLivre`, `Ferragem`, `Projeto`, `ResultadoMotor` |
| `src/core/units.ts` | mm ↔ cm, formatação com 1 decimal, divisão com distribuição de sobra |
| `src/core/limits.ts` | já existe na Fase 1; recebe só os campos que o motor consome |
| `src/core/versao.ts` | hash determinístico (djb2) de entradas + limites aplicados |
| `src/core/validation.ts` | registro dos 4 escopos (limites, ferragens, fixações, passos) com quem/quando |
| `src/core/engine.ts` | valida entrada, escolhe modelo no registro, gera, aplica limites, monta selo |
| `src/core/registry.ts` | `modeloId → FurnitureModel` |
| `src/core/models/low-shelf/schema.ts` | Zod da estante baixa |
| `src/core/models/low-shelf/model.ts` | cálculo puro (peças, alturas livres, ferragens, versão) |
| `src/core/models/low-shelf/steps.ts` | passos em template, preenchidos pelo motor |
| `scripts/demo-golden.ts` | imprime o caso 60 × 90 × 25 no terminal (`npm run demo`) |

## Fórmulas (sem valores mágicos)

```
horizontais   = largura - 2 × espessura
vaoHorizontal = largura - 2 × espessura          // mesma conta, nome de segurança
alturasLivres = divisão inteira de (altura - nHorizontais × espessura) em (nHorizontais - 1) partes
parafusos     = 4 × nHorizontais                 // fundo e ancoragem fora
profTotal     = profundidadeEstrutura + espessuraFundo
sobra         = resto da divisão, 1 mm por espaço, de cima para baixo, sempre reportada
```

## Lista completa dos 42 testes

### A. Caso-ouro (60 × 90 × 25 cm, MDF 18 mm)
1. `gera 2 laterais de 900 × 250 mm`
2. `gera 4 horizontais de 564 × 250 mm`
3. `gera 1 fundo de 600 × 900 mm em MDF 6 mm`
4. `conta 16 parafusos de estrutura, sem fundo e sem ancoragem`
5. `gera 3 alturas livres de 276 mm`
6. `informa profundidade da estrutura de 250 mm e total de 256 mm`
7. `soma das peças confere com o plano de corte`

> Teste 7: para cada material, soma de (quantidade × área da peça) = área total listada no plano de
> corte; área total ≤ área da chapa proposta; e a contagem de peças do plano = contagem da lista.

### B. Geometria e arredondamento
8. `divisão exata de espaços não gera divergência`
9. `divisão com resto distribui 1 mm e reporta divergência de arredondamento`
10. `nenhuma peça sai com medida zero, negativa ou NaN`
11. `nenhuma peça excede a chapa proposta`
12. `formata centímetros com 1 decimal sem arredondar o cálculo`

### C. Vão horizontal (limite de carga)
13. `aceita vão horizontal de 600 mm`
14. `bloqueia vão horizontal de 601 mm com motivo vao_horizontal_excede_limite`
15. `recusa informa a largura máxima permitida (636 mm com chapa de 18 mm)`
16. `projeto declara que o limite de vão foi aplicado a todos os usos`

### D. Ancoragem
17. `não ancora estante de 600 mm sem crianças ou pets`
18. `ancora estante de 601 mm`
19. `ancora estante de 400 mm quando há crianças ou pets`
20. `registra a regra de crianças e pets como origem gestor e não validada`

### E. Espessura e profundidade
21. `aceita somente chapa estrutural nominal de 18 mm no MVP`
22. `bloqueia chapa estrutural nominal de 15 mm e de 25 mm até validação`
23. `aceita espessura real medida de 17 mm e recalcula as peças com ela`
24. `recusa espessura real medida fora da faixa proposta (15 e 20 mm)`
25. `recalcula a largura das horizontais ao trocar a espessura real da chapa`
26. `recalcula a profundidade total ao trocar a espessura do fundo`
27. `avisa quando a espessura real difere da nominal`

> Testes 21–24 usam `ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA` (aceitas `[18]`, bloqueadas `[15, 25]`)
> e `ESPESSURA_REAL_MEDIDA.faixaMm` (16–19 mm, **mm inteiros**), ambos `validado: false` em
> `limits.ts`. Decimal (17,5) tem motivo próprio: `espessura_real_decimal` (P-22).

### F. Entradas e faixas propostas
28. `recusa dimensões fora das faixas propostas de largura, altura e profundidade`
29. `recusa entrada inválida (zero, negativo, texto) com código de motivo`
30. `toda recusa traz alternativa ou próximo passo`

### G. Ferragens e parede
31. `ancoragem traz aviso sobre fiação e encanamento antes de furar`

### H. Peso informado
32. `peso informado não entra em nenhum cálculo e devolve status precisa_revisao`

> Sem limite de carga validado (P-01), o motor nunca aprova por peso: devolve `precisa_revisao`,
> mantém o peso como "a confirmar" e manda para o painel humano.

### I. Selo de protótipo
33. `exibe o selo quando qualquer um dos quatro escopos está pendente`
34. `remove o selo só com limites, ferragens, fixações e passos validados, com quem e quando`
35. `validação de versão anterior do modelo não vale para a versão atual`

### J. Versão e hash
36. `hash da versão muda quando uma entrada muda`
37. `hash da versão muda quando um limite aplicado muda`
38. `projeto exibe versão legível no formato estante-baixa@1.0.0+hash`

### K. Determinismo
39. `mesma entrada gera saída idêntica`

### L. Passos do tutorial
40. `cada passo tem uma única ação, checagem e link de lição`
41. `passo de furar parede inclui alerta de fiação e encanamento`
42. `passo com poeira inclui óculos e máscara PFF2`

## Critério de aceite da Fase 2

- 42 testes verdes, `npm run typecheck` limpo.
- `npm run demo` imprime o caso-ouro com os números acima e o selo
  **"Protótipo: não use para construir"**.
- Nenhum valor de marcenaria fora de `limits.ts`.
