/**
 * Registro de modelos paramétricos.
 *
 * Adicionar um móvel novo = criar a pasta em `models/`, exportar o objeto
 * `ModeloParametrico` e incluí-lo em `MODELOS`. O motor (`engine.ts`) não muda.
 */

import type { z } from "zod";

import { MODELO_ID, MODELO_VERSAO, gerarGeometria } from "./models/low-shelf/model";
import { entradaEstanteBaixaSchema } from "./models/low-shelf/schema";
import { gerarPassos } from "./models/low-shelf/steps";
import type {
  Ancoragem,
  EntradaEstanteBaixa,
  GeometriaEstanteBaixa,
  Passo,
  Projeto,
} from "./types";

export type ModeloParametrico = {
  readonly id: string;
  readonly versao: string;
  readonly schema: z.ZodType<EntradaEstanteBaixa, unknown>;
  readonly gerar: (entrada: EntradaEstanteBaixa) => GeometriaEstanteBaixa;
  readonly passos: (
    entrada: EntradaEstanteBaixa,
    dimensoes: Projeto["dimensoes"],
    ancoragem: Ancoragem,
  ) => Passo[];
};

export const MODELO_ESTANTE_BAIXA: ModeloParametrico = {
  id: MODELO_ID,
  versao: MODELO_VERSAO,
  schema: entradaEstanteBaixaSchema,
  gerar: gerarGeometria,
  passos: gerarPassos,
};

export const MODELOS: readonly ModeloParametrico[] = [MODELO_ESTANTE_BAIXA];

export function buscarModelo(modeloId: string): ModeloParametrico | undefined {
  return MODELOS.find((modelo) => modelo.id === modeloId);
}
