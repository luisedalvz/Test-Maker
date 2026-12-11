import {
  CHAPA_MDF_ESTRUTURAL,
  CHAPA_MDF_FUNDO,
  FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL,
} from "../../limits";
import type {
  Chapa,
  GeometriaEstanteBaixa,
  MaterialId,
  Peca,
  PecaCorte,
} from "../../types";
import { dividirIgual, formatarCm, type DivisaoIgual } from "../../units";

export const MODELO_ID = "estante-baixa";
export const MODELO_VERSAO = "1.0.0";

/**
 * Geometria da estante baixa. Função pura: mesma entrada, mesma saída.
 * Nada de limite de segurança aqui — isso é papel do motor (`engine.ts`).
 *
 * Fórmulas (milímetros inteiros):
 *   horizontais    = largura - 2 × espessura
 *   altura livre   = (altura - nHorizontais × espessura) / (nHorizontais - 1)
 *   profundidade   = estrutura + fundo
 *   parafusos      = porPeca × nHorizontais
 */
export function gerarGeometria(
  entrada: import("../../types").EntradaEstanteBaixa,
): GeometriaEstanteBaixa {
  const espessura = entrada.espessuraRealMm;
  const nHorizontais = entrada.prateleiras + 2;
  const larguraHorizontal = entrada.larguraMm - 2 * espessura;

  const espacoVertical = entrada.alturaMm - nHorizontais * espessura;
  const divisao: DivisaoIgual = dividirIgual(espacoVertical, nHorizontais - 1);

  const profundidadeTotal = entrada.profundidadeEstruturaMm + entrada.espessuraFundoMm;

  const pecas: Peca[] = [
    {
      id: "laterais",
      nome: "Laterais",
      quantidade: 2,
      larguraMm: entrada.profundidadeEstruturaMm,
      alturaMm: entrada.alturaMm,
      espessuraMm: espessura,
      material: "mdf_estrutural",
    },
    {
      id: "horizontais",
      nome: "Peças horizontais (topo, base e prateleiras)",
      quantidade: nHorizontais,
      larguraMm: larguraHorizontal,
      alturaMm: entrada.profundidadeEstruturaMm,
      espessuraMm: espessura,
      material: "mdf_estrutural",
    },
    {
      id: "fundo",
      nome: "Fundo",
      quantidade: 1,
      larguraMm: entrada.larguraMm,
      alturaMm: entrada.alturaMm,
      espessuraMm: entrada.espessuraFundoMm,
      material: "mdf_fundo",
      nota: "Aplicado na face traseira, por fora da estrutura (P-03).",
    },
  ];

  const chapas: Chapa[] = [
    {
      id: CHAPA_MDF_ESTRUTURAL.id,
      material: "mdf_estrutural",
      nome: CHAPA_MDF_ESTRUTURAL.titulo,
      larguraMm: CHAPA_MDF_ESTRUTURAL.larguraMm,
      comprimentoMm: CHAPA_MDF_ESTRUTURAL.comprimentoMm,
      espessuraMm: CHAPA_MDF_ESTRUTURAL.espessuraNominalMm,
      validado: false,
    },
    {
      id: CHAPA_MDF_FUNDO.id,
      material: "mdf_fundo",
      nome: CHAPA_MDF_FUNDO.titulo,
      larguraMm: CHAPA_MDF_FUNDO.larguraMm,
      comprimentoMm: CHAPA_MDF_FUNDO.comprimentoMm,
      espessuraMm: CHAPA_MDF_FUNDO.espessuraNominalMm,
      validado: false,
    },
  ];

  const pecasDeCorte: PecaCorte[] = pecas.map((peca) => ({
    pecaId: peca.id,
    nome: peca.nome,
    quantidade: peca.quantidade,
    larguraMm: peca.larguraMm,
    alturaMm: peca.alturaMm,
    espessuraMm: peca.espessuraMm,
    material: peca.material,
  }));

  const areaPorMaterialMm2: Record<MaterialId, number> = {
    mdf_estrutural: 0,
    mdf_fundo: 0,
  };
  for (const peca of pecas) {
    areaPorMaterialMm2[peca.material] += peca.quantidade * peca.larguraMm * peca.alturaMm;
  }

  const areaChapaPorMaterialMm2: Record<MaterialId, number> = {
    mdf_estrutural: 0,
    mdf_fundo: 0,
  };
  for (const chapa of chapas) {
    areaChapaPorMaterialMm2[chapa.material] = chapa.larguraMm * chapa.comprimentoMm;
  }

  const parafusosPorPeca = FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL.quantidade ?? 0;

  return {
    dimensoes: {
      larguraMm: entrada.larguraMm,
      alturaMm: entrada.alturaMm,
      profundidadeEstruturaMm: entrada.profundidadeEstruturaMm,
      profundidadeTotalMm: profundidadeTotal,
      vaoHorizontalMm: larguraHorizontal,
      alturasLivresMm: divisao.partesMm,
    },
    pecas,
    planoDeCorte: {
      chapas,
      pecas: pecasDeCorte,
      areaPorMaterialMm2,
      areaChapaPorMaterialMm2,
    },
    ferragens: [
      {
        id: "parafusos_estrutura",
        descricao: "Parafusos de estrutura",
        quantidade: parafusosPorPeca * nHorizontais,
        onde: "Cada peça horizontal nas duas laterais",
        especificacao: null,
        nota: "Tipo, bitola, comprimento e pré-furação aguardam validação (P-06).",
      },
      {
        id: "fixacao_fundo",
        descricao: "Fixação do fundo",
        quantidade: null,
        onde: "Fundo na face traseira",
        especificacao: null,
        nota: "Prego, parafuso ou canaleta: a confirmar com o marceneiro (P-14).",
      },
    ],
    divergencias:
      divisao.restoMm > 0
        ? [
            {
              codigo: "vaos_desiguais_por_arredondamento",
              texto: `Alturas livres ficaram com ${divisao.restoMm} mm de sobra distribuída 1 mm por vão: ${divisao.partesMm
                .map((parte) => `${formatarCm(parte)} cm`)
                .join(", ")}.`,
            },
          ]
        : [],
  };
}
