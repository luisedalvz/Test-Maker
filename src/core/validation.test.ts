import { describe, expect, test } from "vitest";

import { gerarProjeto } from "./engine";
import { TEXTO_SELO_PROTOTIPO } from "./limits";
import type { EntradaEstanteBaixa, Sucesso } from "./types";
import {
  ESCOPOS,
  escoposPendentes,
  seloDePrototipo,
  type RegistroValidacao,
} from "./validation";

const MODELO_ID = "estante-baixa";
const MODELO_VERSAO = "1.0.0";

const ENTRADA: EntradaEstanteBaixa = {
  larguraMm: 600,
  alturaMm: 900,
  profundidadeEstruturaMm: 250,
  espessuraNominalMm: 18,
  espessuraRealMm: 18,
  espessuraFundoMm: 6,
  prateleiras: 2,
  uso: "livros",
  criancasOuPets: false,
  pesoInformadoKg: null,
};

function registro(escopo: RegistroValidacao["escopo"]): RegistroValidacao {
  return {
    escopo,
    modeloId: MODELO_ID,
    modeloVersao: MODELO_VERSAO,
    validadoPor: "Marceneiro de teste",
    validadoEm: "2026-12-11T10:00:00.000Z",
  };
}

function projeto(): Sucesso {
  const resultado = gerarProjeto(MODELO_ID, ENTRADA);
  if (resultado.status === "recusado") {
    throw new Error(`Esperava projeto, veio recusa ${resultado.motivo}`);
  }
  return resultado;
}

describe("I. Selo de protótipo", () => {
  test("exibe o selo quando qualquer um dos quatro escopos está pendente", () => {
    expect(ESCOPOS).toHaveLength(4);
    expect(escoposPendentes(MODELO_ID, MODELO_VERSAO, [])).toEqual([
      "limites",
      "ferragens",
      "fixacoes",
      "passos",
    ]);
    expect(seloDePrototipo(MODELO_ID, MODELO_VERSAO, [])).toBe(TEXTO_SELO_PROTOTIPO);

    const parciais = [registro("limites"), registro("ferragens"), registro("fixacoes")];
    expect(seloDePrototipo(MODELO_ID, MODELO_VERSAO, parciais)).toBe(TEXTO_SELO_PROTOTIPO);

    expect(projeto().projeto.selo).toBe(TEXTO_SELO_PROTOTIPO);
  });

  test("remove o selo só com limites, ferragens, fixações e passos validados, com quem e quando", () => {
    const completos = [
      registro("limites"),
      registro("ferragens"),
      registro("fixacoes"),
      registro("passos"),
    ];

    expect(escoposPendentes(MODELO_ID, MODELO_VERSAO, completos)).toEqual([]);
    expect(seloDePrototipo(MODELO_ID, MODELO_VERSAO, completos)).toBeNull();

    const semResponsavel: RegistroValidacao[] = completos.map((item) =>
      item.escopo === "passos" ? { ...item, validadoPor: "   " } : item,
    );
    expect(seloDePrototipo(MODELO_ID, MODELO_VERSAO, semResponsavel)).toBe(
      TEXTO_SELO_PROTOTIPO,
    );

    const semData: RegistroValidacao[] = completos.map((item) =>
      item.escopo === "limites" ? { ...item, validadoEm: "" } : item,
    );
    expect(seloDePrototipo(MODELO_ID, MODELO_VERSAO, semData)).toBe(TEXTO_SELO_PROTOTIPO);
  });

  test("validação de versão anterior do modelo não vale para a versão atual", () => {
    const antigos: RegistroValidacao[] = ESCOPOS.map((escopo) => ({
      ...registro(escopo),
      modeloVersao: "0.9.0",
    }));

    expect(escoposPendentes(MODELO_ID, MODELO_VERSAO, antigos)).toEqual([
      "limites",
      "ferragens",
      "fixacoes",
      "passos",
    ]);
    expect(seloDePrototipo(MODELO_ID, MODELO_VERSAO, antigos)).toBe(TEXTO_SELO_PROTOTIPO);
  });
});
