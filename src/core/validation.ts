/**
 * Registro de validação humana.
 *
 * O selo "Protótipo: não use para construir" só desaparece quando os QUATRO escopos
 * estiverem validados, com quem e quando, para a versão atual do modelo.
 * Validação de versão antiga NÃO vale para a versão nova.
 */

import { TEXTO_SELO_PROTOTIPO } from "./limits";

export type Escopo = "limites" | "ferragens" | "fixacoes" | "passos";

export const ESCOPOS: readonly Escopo[] = ["limites", "ferragens", "fixacoes", "passos"];

export type RegistroValidacao = {
  escopo: Escopo;
  modeloId: string;
  modeloVersao: string;
  /** Quem validou (nome ou identificação do marceneiro). Vazio não vale. */
  validadoPor: string;
  /** Quando validou (ISO 8601). Vazio não vale. */
  validadoEm: string;
  nota?: string;
};

/**
 * Validações existentes hoje: **nenhuma**. É por isso que todo projeto sai com o selo.
 * Novos registros entram aqui (ou vêm do banco) com quem validou e quando.
 */
export const VALIDACOES: readonly RegistroValidacao[] = [];

function registroValePara(
  registro: RegistroValidacao,
  modeloId: string,
  modeloVersao: string,
): boolean {
  return (
    registro.modeloId === modeloId &&
    registro.modeloVersao === modeloVersao &&
    registro.validadoPor.trim().length > 0 &&
    registro.validadoEm.trim().length > 0
  );
}

export function escoposPendentes(
  modeloId: string,
  modeloVersao: string,
  registros: readonly RegistroValidacao[] = VALIDACOES,
): Escopo[] {
  return ESCOPOS.filter(
    (escopo) =>
      !registros.some(
        (registro) =>
          registro.escopo === escopo && registroValePara(registro, modeloId, modeloVersao),
      ),
  );
}

/** Texto do selo, ou `null` quando os quatro escopos estão validados. */
export function seloDePrototipo(
  modeloId: string,
  modeloVersao: string,
  registros: readonly RegistroValidacao[] = VALIDACOES,
): string | null {
  return escoposPendentes(modeloId, modeloVersao, registros).length > 0
    ? TEXTO_SELO_PROTOTIPO
    : null;
}
