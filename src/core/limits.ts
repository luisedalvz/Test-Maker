/**
 * ÚNICO lugar do projeto onde vivem limites de segurança, medidas de referência de chapa,
 * faixas de dimensão e avisos técnicos.
 *
 * REGRAS DESTE ARQUIVO
 * - Nenhum valor aqui foi validado por marceneiro. `validado: false` em todos.
 * - Enquanto existir item com `validado: false`, a interface e o PDF mostram
 *   "Protótipo: não use para construir".
 * - Alterar um valor é decisão de produto + marcenaria: atualize também `PENDENCIAS.md`.
 * - Este arquivo é DADO, não lógica. Nenhum cálculo acontece aqui.
 * - `registradoEm` é data literal de propósito: o motor não usa `Date.now()`.
 */

export type Origem = "briefing" | "gestor" | "proposta";

export type Limite = {
  readonly id: string;
  readonly titulo: string;
  readonly valorMm: number | null;
  readonly unidade: "mm" | "kg" | "un" | "regra" | "texto";
  readonly comparacao?: "inclusivo" | "exclusivo";
  /** Quantidade de peças/itens, quando o limite é uma contagem (ex.: parafusos). */
  readonly quantidade?: number;
  /** Faixa aceita, quando o limite é um intervalo (min/max inclusivos). */
  readonly faixaMm?: { readonly min: number; readonly max: number };
  /** Valores aceitos (lista fechada). */
  readonly aceitasMm?: readonly number[];
  /** Valores recusados até validação de marceneiro. */
  readonly bloqueadasAteValidacaoMm?: readonly number[];
  /** Quando a medida só aceita milímetros inteiros (sem decimais). */
  readonly apenasInteiros?: boolean;
  /**
   * Literal `false` de propósito: enquanto o tipo só aceitar `false`, é impossível
   * "validar" um limite sem criar antes o registro de validação (quem/quando/versão).
   */
  readonly validado: false;
  readonly origem: Origem;
  readonly registradoEm: string;
  readonly nota: string;
};

const REGISTRADO_EM = "2026-12-10";

// ---------------------------------------------------------------------------
// Regras estruturais (briefing)
// ---------------------------------------------------------------------------

/** Vão horizontal máximo entre apoios (não confundir com altura livre entre prateleiras). */
export const LIMITE_VAO_HORIZONTAL_LIVROS: Limite = {
  id: "limite_vao_horizontal_livros",
  titulo: "Vão horizontal máximo entre apoios, livros, MDF 18 mm",
  valorMm: 600,
  unidade: "mm",
  comparacao: "inclusivo",
  validado: false,
  origem: "briefing",
  registradoEm: REGISTRADO_EM,
  nota: "600 mm passa, 601 mm bloqueia. O briefing declara o limite apenas para livros; no MVP aplicamos a todos os usos por precaução (P-05).",
};

/** Ancoragem obrigatória acima desta altura. */
export const REGRA_ANCORAGEM_POR_ALTURA: Limite = {
  id: "regra_ancoragem_por_altura",
  titulo: "Ancoragem obrigatória em móveis com altura acima de 600 mm",
  valorMm: 600,
  unidade: "mm",
  comparacao: "exclusivo",
  validado: false,
  origem: "briefing",
  registradoEm: REGISTRADO_EM,
  nota: "600 mm não ancora, 601 mm ancora.",
};

/** Regra nova do gestor, não consta no briefing original. */
export const REGRA_ANCORAGEM_CRIANCAS_PETS: Limite = {
  id: "regra_ancoragem_criancas_pets",
  titulo: "Ancoragem obrigatória quando há crianças ou pets no ambiente",
  valorMm: null,
  unidade: "regra",
  validado: false,
  origem: "gestor",
  registradoEm: REGISTRADO_EM,
  nota: "Acrescentada na revisão de 2026-12-10. Somar à regra de altura (OU lógico). Confirmar alcance: sempre, ou só quando a criança alcança o móvel? (P-02)",
};

/** A espessura informada pela pessoa é nominal; pedir a real e recalcular. */
export const REGRA_ESPESSURA_REAL: Limite = {
  id: "regra_espessura_real",
  titulo: "Pedir a espessura real da chapa e recalcular o projeto",
  valorMm: null,
  unidade: "regra",
  validado: false,
  origem: "briefing",
  registradoEm: REGISTRADO_EM,
  nota: "MDF 18 mm nominal costuma medir menos. O projeto mostra nominal e real, e recalcula com a real (P-08).",
};

// ---------------------------------------------------------------------------
// Avisos técnicos obrigatórios
// ---------------------------------------------------------------------------

/** Aviso exibido antes de qualquer furo na parede. */
export const AVISO_INSTALACOES_PAREDE = {
  id: "aviso_instalacoes_parede",
  titulo: "Verificar fiação e encanamento antes de furar a parede",
  texto:
    "Antes de furar a parede, verifique fiação elétrica e encanamento no local. Use um detector de metais/tubulação ou consulte o síndico ou o proprietário. Não fure às cegas.",
  validado: false as const,
  origem: "briefing" as const,
  registradoEm: REGISTRADO_EM,
  nota: "O aviso é sobre a PAREDE. O móvel não tem parte elétrica.",
};

/** EPI quando houver poeira (corte feito na loja, mas há lixamento e limpeza). */
export const REGRA_EPI_POEIRA = {
  id: "regra_epi_poeira",
  titulo: "Recomendar óculos e máscara PFF2 quando houver poeira",
  texto: "Use óculos de proteção e máscara PFF2 ao lixar ou limpar poeira de MDF.",
  validado: false as const,
  origem: "briefing" as const,
  registradoEm: REGISTRADO_EM,
  nota: "PFF2 não substitui ventilação do ambiente.",
};

// ---------------------------------------------------------------------------
// Chapa e corte — PROPOSTA, não validada
// ---------------------------------------------------------------------------

/**
 * PROPOSTA. Tamanho de chapa comum no Brasil (2750 × 1850 mm), sujeito a conferência
 * na loja escolhida. O motor nunca assume sobra nem desconto de corte sem confirmação.
 */
export const CHAPA_MDF_ESTRUTURAL = {
  id: "chapa_mdf_estrutural",
  titulo: "Chapa MDF estrutural 18 mm — tamanho proposto",
  larguraMm: 1850,
  comprimentoMm: 2750,
  espessuraNominalMm: 18,
  validado: false as const,
  origem: "proposta" as const,
  registradoEm: REGISTRADO_EM,
  nota: "PROPOSTA do desenvolvimento, sem validação de fornecedor. Confirmar tamanho real da loja, sentido do veio e se a loja cobra corte por peça (P-09, P-11).",
};

/** PROPOSTA. Fundo em MDF 6 mm, mesma chapa. */
export const CHAPA_MDF_FUNDO = {
  id: "chapa_mdf_fundo",
  titulo: "Chapa MDF 6 mm para fundo — tamanho proposto",
  larguraMm: 1850,
  comprimentoMm: 2750,
  espessuraNominalMm: 6,
  validado: false as const,
  origem: "proposta" as const,
  registradoEm: REGISTRADO_EM,
  nota: "PROPOSTA. Confirmar se a loja vende 6 mm e se o fundo é aplicado por fora (P-03, P-11).",
};

/** PROPOSTA. Folga entre a medida pedida e o corte entregue pela loja. */
export const FOLGA_CORTE_MM = {
  id: "folga_corte",
  valorMm: 0,
  validado: false as const,
  origem: "proposta" as const,
  registradoEm: REGISTRADO_EM,
  nota: "PROPOSTA: assumir corte exato. Se a loja tiver tolerância, o valor entra aqui e o plano de corte avisa (P-09).",
};

// ---------------------------------------------------------------------------
// Espessura da chapa — regra do gestor + proposta de faixa real
// ---------------------------------------------------------------------------

/**
 * Decisão de 2026-12-10: no MVP só entra MDF estrutural nominal de 18 mm.
 * 15 mm e 25 mm ficam bloqueados até um marceneiro validar o modelo com eles.
 */
export const ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA: Limite = {
  id: "espessura_nominal_estrutural_aceita",
  titulo: "Chapa estrutural aceita no MVP: somente MDF nominal de 18 mm",
  valorMm: 18,
  unidade: "mm",
  comparacao: "inclusivo",
  aceitasMm: [18],
  bloqueadasAteValidacaoMm: [15, 25],
  validado: false,
  origem: "gestor",
  registradoEm: REGISTRADO_EM,
  nota: "Nominal diferente de 18 mm (15 e 25 inclusive) é recusado com motivo, não gera projeto. Liberar só após validação por marceneiro (P-21).",
};

/**
 * PROPOSTA. A espessura real medida pela pessoa pode diferir da nominal
 * (MDF 18 normalmente mede menos). Aceitamos uma faixa estreita e recalculamos
 * todas as peças com o valor medido.
 */
export const ESPESSURA_REAL_MEDIDA: Limite = {
  id: "espessura_real_medida",
  titulo: "Faixa aceita para a espessura real medida da chapa estrutural",
  valorMm: null,
  unidade: "mm",
  comparacao: "inclusivo",
  faixaMm: { min: 16, max: 19 },
  apenasInteiros: true,
  validado: false,
  origem: "proposta",
  registradoEm: REGISTRADO_EM,
  nota: "PROPOSTA do desenvolvimento, sem validação: 16 a 19 mm, apenas inteiros. Fora da faixa ou com decimal, o motor recusa e pede nova medição. O recálculo usa a espessura medida, nunca a nominal (P-08/P-20/P-22).",
};

// ---------------------------------------------------------------------------
// Ferragens — quantidade por peça
// ---------------------------------------------------------------------------

/**
 * Caso de teste do briefing: 4 horizontais × 4 parafusos = 16 de estrutura.
 * Tipo, bitola, comprimento e pré-furação continuam pendentes (P-06).
 */
export const FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL: Limite = {
  id: "ferragem_parafusos_por_peca_horizontal",
  titulo: "Parafusos por peça horizontal (topo, base e prateleiras)",
  valorMm: null,
  unidade: "un",
  quantidade: 4,
  validado: false,
  origem: "briefing",
  registradoEm: REGISTRADO_EM,
  nota: "Contagem de estrutura apenas: fundo e ancoragem ficam fora. Tipo, bitola e pré-furação pendentes (P-06).",
};

// ---------------------------------------------------------------------------
// Textos e estimativas
// ---------------------------------------------------------------------------

/** Texto exato do selo exigido pelo briefing. Não mudar sem mudar o briefing. */
export const TEXTO_SELO_PROTOTIPO = "Protótipo: não use para construir";

/**
 * PROPOSTA. Estimativas grosseiras só para orientar; não são promessa nem cálculo
 * de custo real. A origem da tabela de tempo/preço está em aberto (P-10).
 */
export const ESTIMATIVAS_ESTANTE_BAIXA = {
  id: "estimativas_estante_baixa",
  dificuldade: "fácil",
  tempoMinMin: 60,
  tempoMinMax: 120,
  custoMinBRL: 250,
  custoMaxBRL: 450,
  validado: false as const,
  origem: "proposta" as const,
  registradoEm: REGISTRADO_EM,
  nota: "PROPOSTA: faixas amplas, sem pesquisa de preço. Sempre exibir como estimativa (P-10).",
};

// ---------------------------------------------------------------------------
// Faixas de dimensão — PROPOSTA, não validadas
// ---------------------------------------------------------------------------

/**
 * PROPOSTA de sanidade de entrada do modelo "estante baixa".
 * São limites de ENTRADA (o que o formulário aceita), diferentes do limite de vão.
 * Atenção: a largura utilizável fica menor que 1200 mm enquanto o limite de vão
 * horizontal de 600 mm estiver ativo (≈ 636 mm com laterais de 18 mm).
 */
export const DIMENSOES_ESTANTE_BAIXA = {
  id: "dimensoes_estante_baixa",
  larguraMm: { min: 300, max: 1200 },
  alturaMm: { min: 200, max: 1200 },
  profundidadeEstruturaMm: { min: 150, max: 400 },
  /** Somente 18 mm no MVP; ver ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA. */
  espessurasEstruturaisAceitasMm: [18],
  espessurasEstruturaisBloqueadasMm: [15, 25],
  espessuraEstruturalPadraoMm: 18,
  espessurasFundoAceitasMm: [3, 6],
  espessuraFundoPadraoMm: 6,
  prateleirasPorModelo: 2,
  validado: false as const,
  origem: "proposta" as const,
  registradoEm: REGISTRADO_EM,
  nota: "PROPOSTA do desenvolvimento, sem validação de marceneiro. Não cobre carga, não cobre uso infantil. Ajustar após P-12.",
};

// ---------------------------------------------------------------------------
// Índice para o selo de protótipo
// ---------------------------------------------------------------------------

/** Todo item que precisa de validação humana antes de o selo sumir. */
export const ITENS_QUE_BLOQUEIAM_O_SELO = [
  LIMITE_VAO_HORIZONTAL_LIVROS,
  REGRA_ANCORAGEM_POR_ALTURA,
  REGRA_ANCORAGEM_CRIANCAS_PETS,
  REGRA_ESPESSURA_REAL,
  AVISO_INSTALACOES_PAREDE,
  REGRA_EPI_POEIRA,
  CHAPA_MDF_ESTRUTURAL,
  CHAPA_MDF_FUNDO,
  FOLGA_CORTE_MM,
  DIMENSOES_ESTANTE_BAIXA,
  ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA,
  ESPESSURA_REAL_MEDIDA,
  FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL,
] as const satisfies ReadonlyArray<{ readonly id: string; readonly validado: false }>;
