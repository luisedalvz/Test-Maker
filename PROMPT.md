# PROMPT.md — briefing consolidado

> Este é o briefing consolidado do MVP, mantido no repositório como documento oficial.
> **Números de engenharia** (limites, chapa, faixas, ferragens) vivem em
> `src/core/limits.ts` e são a única fonte da verdade para cálculo. Dúvidas abertas ficam em
> `PENDENCIAS.md`.

---

## Objetivo do MVP

MVP de uma plataforma de móveis DIY para iniciantes absolutos, que usam principalmente o celular.

A pessoa envia uma foto, um desenho ou uma descrição de um móvel. A plataforma transforma isso em um
tutorial simples e seguro, com medidas, plano de corte para levar à loja, materiais, ferramentas e
passo a passo.

Neste MVP, construir somente o modelo **estante baixa**, de ponta a ponta, deixando a arquitetura
pronta para adicionar prateleira, nicho, banco e mesa lateral depois, sem reescrever o motor.

## Regras inegociáveis

- A IA **apenas interpreta** o pedido (categoria, estrutura e dúvidas). Ela nunca calcula cortes,
  cargas ou quantidades.
- Todos os cálculos saem de um **motor de regras determinístico**, em funções puras e com testes.
- Foto não define medida. O usuário sempre confirma as dimensões. Valores sugeridos aparecem como
  "a confirmar".
- Todo corte é feito na loja. Nenhum tutorial manda o usuário serrar.
- Somente móveis de uso interno.
- Fora do escopo: beliche, berço, móvel suspenso pesado, balanço e qualquer item com parte elétrica.
  Recuse com clareza e sugira uma alternativa.
- Nenhum projeto chega ao usuário sem **aprovação humana** no painel de revisão.
- Limites de carga, vão e ancoragem são **provisórios** até validação por um marceneiro. Centralize-os
  em um único arquivo e marque cada um como não validado.
- Enquanto houver valor não validado, a interface e o PDF exibem "Protótipo: não use para construir".

## Fluxo principal

1. Envio de foto, desenho ou texto, com consentimento para uso da imagem.
2. Questionário: local, o que o móvel vai sustentar e peso aproximado, largura, altura, profundidade,
   presença de crianças ou pets, ferramentas e orçamento.
3. Interpretação e escolha de um modelo paramétrico.
4. Desenho simples com medidas e a pergunta "É isso que você quer?".
5. Geração do projeto pelo motor de regras.
6. Revisão humana (aprovar, rejeitar ou comentar).
7. Tutorial no celular, com versão para imprimir ou salvar em PDF.

## Conteúdo do tutorial

- Dificuldade, tempo e custo estimados (sempre identificados como estimativa)
- Lista de materiais e plano de corte
- Ferramentas obrigatórias, opcionais e substitutas
- Passos com uma ação cada, ilustração, alerta e checagem
- Botão "algo não encaixou" em todos os passos
- Versão do projeto, para avisar sobre correções
- Links para a lição necessária naquele passo

## Caso de teste obrigatório da estante baixa

Dimensões: 60 L × 90 A × 25 P cm, MDF 18 mm.

- 2 laterais de 90 × 25 cm
- 4 peças horizontais (topo, base e 2 prateleiras) de 56,4 × 25 cm
- 1 fundo de 60 × 90 cm em MDF 6 mm
- 16 parafusos na estrutura, sem contar fundo e ancoragem
- Vãos internos iguais de 27,6 cm

## Regras provisórias (marcar como não validadas)

- Vão máximo de 60 cm para livros em MDF 18 mm
- Ancoragem obrigatória em móveis com mais de 60 cm de altura
- Pedir a espessura real da chapa e recalcular
- Alertar para fiação e encanamento antes de furar a parede
- Recomendar óculos e máscara PFF2 quando houver poeira

## Stack

- Next.js e TypeScript, site responsivo (sem app nativo)
- Tailwind CSS
- SQLite com um ORM
- Zod para validar entradas e a resposta da IA
- Vitest para os testes
- IA atrás de uma interface própria, com um **modo simulado** que funciona sem chave de API

Chaves somente em variáveis de ambiente. Se discordar de alguma escolha, explique antes de mudar.

## Conteúdo educacional

Lições curtas em arquivos Markdown: segurança, medição, materiais, uniões e acabamento.

## Privacidade e segurança

- Validar tipo e tamanho dos arquivos enviados
- Permitir que o usuário apague suas fotos e dados (LGPD)
- Proteger o painel de revisão com autenticação
- Cadastro e uso previstos para maiores de 18 anos; a forma de verificação depende de revisão jurídica

## Fora do MVP

Opções intermediária e avançada, 3D, realidade aumentada, lojas parceiras, comunidade e análise de
foto da montagem.

## Como trabalhar

Fases:

1. Estrutura do projeto e `AGENTS.md` com as regras inegociáveis
2. Motor de regras da estante e testes
3. Questionário e desenho de confirmação
4. Tutorial e impressão
5. Envio de imagem e interpretação (primeiro simulada)
6. Painel de revisão
7. Lições

Em cada fase: mostrar o plano antes de alterar arquivos; implementar, rodar os testes e dizer como
testar; parar e esperar aprovação. Não inventar regras de marcenaria. Se faltar uma, perguntar e
registrar em `PENDENCIAS.md`.

---

## Adendos aprovados depois do briefing

Decisões do gestor, registradas em `limits.ts` (todas `validado: false`) e em `PENDENCIAS.md`.

| Data | Decisão | Onde |
|---|---|---|
| 2026-12-10 | Ancoragem também obrigatória quando há crianças ou pets (regra nova, não estava no briefing) | `REGRA_ANCORAGEM_CRIANCAS_PETS` · P-02 |
| 2026-12-10 | Selo de protótipo só some com **limites, ferragens, fixações e passos** validados, com quem e quando, na versão atual | `AGENTS.md` §1.10 |
| 2026-12-10 | Vão horizontal acima do limite **bloqueia** e oferece alternativa (reduzir largura; montante central como variante futura) | plano da Fase 2 |
| 2026-12-10 | Peso informado não valida carga: resultado `precisa_revisao` | P-01 |
| 2026-12-10 | Somente MDF **nominal 18 mm** no MVP; 15 e 25 mm bloqueados até validação | `ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA` · P-21 |
| 2026-12-10 | Espessura **real medida** aceita, em mm inteiros, na faixa proposta de 16 a 19 mm e recalculada | `ESPESSURA_REAL_MEDIDA` · P-08, P-20, P-22 |
| 2026-12-10 | Quantidade de parafusos por peça horizontal centralizada em `limits.ts` | `FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL` · P-06 |
