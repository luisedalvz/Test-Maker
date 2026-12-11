/**
 * Motor determinístico de regras.
 *
 * Entrada: id do modelo + dados brutos do questionário.
 * Saída: `ok`, `precisa_revisao` ou `recusado`, sempre como DADO.
 * Nenhuma regra de negócio usa `throw`; nada aqui depende de banco, React ou relógio.
 *
 * Toda decisão de engenharia vem de `limits.ts`. Este arquivo só aplica e explica.
 */

import {
  AVISO_INSTALACOES_PAREDE,
  CHAPA_MDF_ESTRUTURAL,
  CHAPA_MDF_FUNDO,
  DIMENSOES_ESTANTE_BAIXA,
  ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA,
  ESPESSURA_REAL_MEDIDA,
  ESTIMATIVAS_ESTANTE_BAIXA,
  FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL,
  FOLGA_CORTE_MM,
  LIMITE_VAO_HORIZONTAL_LIVROS,
  REGRA_ANCORAGEM_CRIANCAS_PETS,
  REGRA_ANCORAGEM_POR_ALTURA,
  REGRA_EPI_POEIRA,
  REGRA_ESPESSURA_REAL,
} from "./limits";
import type { Origem } from "./limits";
import { buscarModelo } from "./registry";
import type {
  Ancoragem,
  Aviso,
  EntradaEstanteBaixa,
  LimiteAplicado,
  MotivoRecusa,
  Projeto,
  Recusa,
  ResultadoMotor,
} from "./types";
import { formatarCm } from "./units";
import { montarVersao } from "./versao";
import { seloDePrototipo } from "./validation";

function recusar(
  motivo: MotivoRecusa,
  mensagem: string,
  alternativas: string[],
  detalhes?: string[],
): Recusa {
  return {
    status: "recusado",
    motivo,
    mensagem,
    alternativas:
      alternativas.length > 0 ? alternativas : ["Revise os dados e tente novamente."],
    ...(detalhes && detalhes.length > 0 ? { detalhes } : {}),
  };
}

type FonteDeLimite = {
  id: string;
  validado: false;
  origem: Origem;
  nota: string;
};

function limiteAplicado(
  fonte: FonteDeLimite,
  valor: number | string | null,
  unidade: string,
): LimiteAplicado {
  return {
    id: fonte.id,
    valor,
    unidade,
    validado: false,
    origem: fonte.origem,
    nota: fonte.nota,
  };
}

/** Regras de ancoragem: altura acima do limite OU crianças/pets no ambiente. */
function calcularAncoragem(entrada: EntradaEstanteBaixa): Ancoragem {
  const limiteAltura = REGRA_ANCORAGEM_POR_ALTURA.valorMm ?? 600;
  const motivos: string[] = [];

  if (entrada.alturaMm > limiteAltura) {
    motivos.push(`Altura de ${entrada.alturaMm} mm é maior que ${limiteAltura} mm.`);
  }
  if (entrada.criancasOuPets) {
    motivos.push("Há crianças ou pets no ambiente.");
  }

  const obrigatoria = motivos.length > 0;

  return {
    obrigatoria,
    motivos,
    pontos: null,
    nota: obrigatoria
      ? "Obrigatória. Tipo de bucha, quantidade e posição dos pontos dependem do tipo de parede e de validação de marceneiro (P-07)."
      : "Não obrigatória para esta altura e este ambiente. Ainda assim, ancore se houver risco de tombar.",
  };
}

function montarAvisos(entrada: EntradaEstanteBaixa, ancoragem: Ancoragem): Aviso[] {
  const avisos: Aviso[] = [];

  if (ancoragem.obrigatoria) {
    avisos.push({
      id: AVISO_INSTALACOES_PAREDE.id,
      tipo: "seguranca",
      texto: AVISO_INSTALACOES_PAREDE.texto,
    });
  }

  if (entrada.espessuraRealMm !== entrada.espessuraNominalMm) {
    avisos.push({
      id: "espessura_real_diferente_da_nominal",
      tipo: "informativo",
      texto: `A espessura real medida (${entrada.espessuraRealMm} mm) difere da nominal (${entrada.espessuraNominalMm} mm). O projeto foi recalculado com a espessura real.`,
    });
  }

  if (entrada.pesoInformadoKg !== null) {
    avisos.push({
      id: "peso_informado_a_confirmar",
      tipo: "informativo",
      texto: `Peso informado: ${entrada.pesoInformadoKg} kg — a confirmar. Não há limite de carga validado, então o peso não aprova o projeto (P-01).`,
    });
  }

  avisos.push({
    id: REGRA_EPI_POEIRA.id,
    tipo: "seguranca",
    texto: REGRA_EPI_POEIRA.texto,
  });

  return avisos;
}

function montarLimitesAplicados(entrada: EntradaEstanteBaixa): LimiteAplicado[] {
  return [
    limiteAplicado(
      LIMITE_VAO_HORIZONTAL_LIVROS,
      LIMITE_VAO_HORIZONTAL_LIVROS.valorMm,
      "mm",
    ),
    limiteAplicado(
      REGRA_ANCORAGEM_POR_ALTURA,
      REGRA_ANCORAGEM_POR_ALTURA.valorMm,
      "mm",
    ),
    limiteAplicado(REGRA_ANCORAGEM_CRIANCAS_PETS, null, "regra"),
    limiteAplicado(REGRA_ESPESSURA_REAL, null, "regra"),
    limiteAplicado(
      ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA,
      ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA.valorMm,
      "mm",
    ),
    limiteAplicado(ESPESSURA_REAL_MEDIDA, entrada.espessuraRealMm, "mm"),
    limiteAplicado(
      FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL,
      FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL.quantidade ?? null,
      "un",
    ),
    limiteAplicado(DIMENSOES_ESTANTE_BAIXA, null, "regra"),
    limiteAplicado(
      CHAPA_MDF_ESTRUTURAL,
      `${CHAPA_MDF_ESTRUTURAL.larguraMm}x${CHAPA_MDF_ESTRUTURAL.comprimentoMm}`,
      "mm",
    ),
    limiteAplicado(
      CHAPA_MDF_FUNDO,
      `${CHAPA_MDF_FUNDO.larguraMm}x${CHAPA_MDF_FUNDO.comprimentoMm}`,
      "mm",
    ),
    limiteAplicado(FOLGA_CORTE_MM, FOLGA_CORTE_MM.valorMm, "mm"),
    limiteAplicado(AVISO_INSTALACOES_PAREDE, null, "texto"),
    limiteAplicado(REGRA_EPI_POEIRA, null, "texto"),
  ];
}

function validarFaixasDeDimensao(entrada: EntradaEstanteBaixa): Recusa | null {
  const verificacoes = [
    {
      nome: "largura",
      valor: entrada.larguraMm,
      faixa: DIMENSOES_ESTANTE_BAIXA.larguraMm,
    },
    {
      nome: "altura",
      valor: entrada.alturaMm,
      faixa: DIMENSOES_ESTANTE_BAIXA.alturaMm,
    },
    {
      nome: "profundidade da estrutura",
      valor: entrada.profundidadeEstruturaMm,
      faixa: DIMENSOES_ESTANTE_BAIXA.profundidadeEstruturaMm,
    },
  ];

  for (const verificacao of verificacoes) {
    const { valor, faixa } = verificacao;
    if (!Number.isInteger(valor) || valor < faixa.min || valor > faixa.max) {
      return recusar(
        "dimensao_fora_da_faixa",
        `A ${verificacao.nome} de ${valor} mm está fora da faixa aceita (${faixa.min} a ${faixa.max} mm, em milímetros inteiros).`,
        [
          `Ajuste a ${verificacao.nome} para um valor inteiro entre ${faixa.min} e ${faixa.max} mm.`,
          "As faixas são uma proposta do desenvolvimento e ainda não foram validadas por marceneiro (P-12).",
        ],
      );
    }
  }

  return null;
}

/**
 * Gera o projeto de um modelo registrado.
 *
 * @param modeloId id do modelo (ex.: `estante-baixa`)
 * @param entradaBruta dados do questionário, ainda não confiáveis
 */
export function gerarProjeto(modeloId: string, entradaBruta: unknown): ResultadoMotor {
  const modelo = buscarModelo(modeloId);
  if (!modelo) {
    return recusar(
      "modelo_inexistente",
      `O modelo "${modeloId}" não existe neste MVP.`,
      [
        "Use o modelo estante-baixa.",
        "Prateleira, nicho, banco e mesa lateral ainda não estão disponíveis.",
      ],
    );
  }

  const analise = modelo.schema.safeParse(entradaBruta);
  if (!analise.success) {
    return recusar(
      "entrada_invalida",
      "Os dados do questionário estão incompletos ou fora do formato esperado.",
      [
        "Preencha largura, altura e profundidade em milímetros inteiros e escolha um uso da lista.",
        "Todas as medidas precisam ser maiores que zero.",
      ],
      analise.error.issues.map((issue) => {
        const caminho = issue.path.length > 0 ? issue.path.join(".") : "entrada";
        return `${caminho}: ${issue.message}`;
      }),
    );
  }

  const entrada = analise.data;

  const nominaisAceitas = ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA.aceitasMm ?? [];
  if (!nominaisAceitas.includes(entrada.espessuraNominalMm)) {
    return recusar(
      "espessura_nominal_nao_suportada",
      `A chapa estrutural nominal de ${entrada.espessuraNominalMm} mm não está liberada no MVP.`,
      [
        `Use MDF nominal de ${nominaisAceitas.join(" ou ")} mm, a única chapa estrutural liberada.`,
        "MDF nominal de 15 mm ou 25 mm será liberado depois da validação de um marceneiro (P-21).",
      ],
    );
  }

  if (
    ESPESSURA_REAL_MEDIDA.apenasInteiros &&
    !Number.isInteger(entrada.espessuraRealMm)
  ) {
    return recusar(
      "espessura_real_decimal",
      `A espessura real de ${entrada.espessuraRealMm} mm tem decimal; o MVP trabalha em milímetros inteiros.`,
      [
        "Meça novamente e informe a espessura em milímetros inteiros (ex.: 17 mm).",
        "Aceitar decimal (ex.: 17,5 mm) ainda depende de decisão de arredondamento (P-22).",
      ],
    );
  }

  const faixaReal = ESPESSURA_REAL_MEDIDA.faixaMm;
  if (
    faixaReal &&
    (entrada.espessuraRealMm < faixaReal.min || entrada.espessuraRealMm > faixaReal.max)
  ) {
    return recusar(
      "espessura_real_fora_da_faixa",
      `A espessura real de ${entrada.espessuraRealMm} mm está fora da faixa aceita (${faixaReal.min} a ${faixaReal.max} mm).`,
      [
        `Meça novamente e informe um valor inteiro entre ${faixaReal.min} e ${faixaReal.max} mm.`,
        "Se a chapa estiver fora dessa faixa, confirme na loja se é mesmo MDF nominal de 18 mm (P-08/P-20).",
      ],
    );
  }

  if (!DIMENSOES_ESTANTE_BAIXA.espessurasFundoAceitasMm.includes(entrada.espessuraFundoMm)) {
    return recusar(
      "espessura_fundo_nao_suportada",
      `A chapa de fundo de ${entrada.espessuraFundoMm} mm não está liberada no MVP.`,
      [
        `Use fundo em MDF de ${DIMENSOES_ESTANTE_BAIXA.espessurasFundoAceitasMm.join(" ou ")} mm.`,
        "Outras espessuras de fundo ainda não foram validadas (P-14).",
      ],
    );
  }

  if (entrada.prateleiras !== DIMENSOES_ESTANTE_BAIXA.prateleirasPorModelo) {
    return recusar(
      "prateleiras_nao_suportadas",
      `Este modelo aceita exatamente ${DIMENSOES_ESTANTE_BAIXA.prateleirasPorModelo} prateleiras; foram pedidas ${entrada.prateleiras}.`,
      [
        `Use ${DIMENSOES_ESTANTE_BAIXA.prateleirasPorModelo} prateleiras.`,
        "Outras configurações ainda não têm regra de montagem validada (P-13).",
      ],
    );
  }

  const recusaDeDimensao = validarFaixasDeDimensao(entrada);
  if (recusaDeDimensao) {
    return recusaDeDimensao;
  }

  const vaoHorizontalMm = entrada.larguraMm - 2 * entrada.espessuraRealMm;
  const limiteVaoMm = LIMITE_VAO_HORIZONTAL_LIVROS.valorMm ?? 0;
  if (vaoHorizontalMm > limiteVaoMm) {
    const larguraMaximaMm = limiteVaoMm + 2 * entrada.espessuraRealMm;
    return recusar(
      "vao_horizontal_excede_limite",
      `O vão horizontal entre as laterais ficou em ${vaoHorizontalMm} mm, acima do limite de ${limiteVaoMm} mm.`,
      [
        `Reduza a largura total para até ${larguraMaximaMm} mm (${formatarCm(larguraMaximaMm)} cm) e tente novamente.`,
        "Um montante central dividiria o vão, mas essa variante ainda não está liberada (P-15).",
      ],
      [
        `Largura informada: ${entrada.larguraMm} mm. Espessura real: ${entrada.espessuraRealMm} mm.`,
      ],
    );
  }

  const geometria = modelo.gerar(entrada);
  const ancoragem = calcularAncoragem(entrada);
  const limitesUsados = montarLimitesAplicados(entrada);
  const { hashVersao, versao } = montarVersao({
    modeloId: modelo.id,
    modeloVersao: modelo.versao,
    entrada,
    limitesAplicados: limitesUsados,
  });

  const motivosRevisao: string[] = [];
  if (entrada.pesoInformadoKg !== null) {
    motivosRevisao.push(
      "Peso informado não validado: sem limite de carga aprovado, o projeto precisa de revisão humana (P-01).",
    );
  }

  const projeto: Projeto = {
    modeloId: modelo.id,
    modeloVersao: modelo.versao,
    versao,
    hashVersao,
    entrada,
    dimensoes: geometria.dimensoes,
    pecas: geometria.pecas,
    planoDeCorte: geometria.planoDeCorte,
    ferragens: geometria.ferragens,
    ancoragem,
    avisos: montarAvisos(entrada, ancoragem),
    estimativas: {
      dificuldade: ESTIMATIVAS_ESTANTE_BAIXA.dificuldade,
      tempoMinMin: ESTIMATIVAS_ESTANTE_BAIXA.tempoMinMin,
      tempoMinMax: ESTIMATIVAS_ESTANTE_BAIXA.tempoMinMax,
      custoMinBRL: ESTIMATIVAS_ESTANTE_BAIXA.custoMinBRL,
      custoMaxBRL: ESTIMATIVAS_ESTANTE_BAIXA.custoMaxBRL,
      nota: ESTIMATIVAS_ESTANTE_BAIXA.nota,
    },
    passos: modelo.passos(entrada, geometria.dimensoes, ancoragem),
    limitesUsados,
    divergencias: geometria.divergencias,
    selo: seloDePrototipo(modelo.id, modelo.versao),
  };

  return {
    status: motivosRevisao.length > 0 ? "precisa_revisao" : "ok",
    projeto,
    motivosRevisao,
  };
}
