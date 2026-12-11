import { describe, expect, test } from "vitest";

import { gerarProjeto } from "./engine";
import type { EntradaEstanteBaixa, Sucesso } from "./types";
import { montarVersao } from "./versao";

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

const LIMITES = [{ id: "limite_vao_horizontal_livros", valor: 600 }];

function projeto(): Sucesso {
  const resultado = gerarProjeto("estante-baixa", ENTRADA);
  if (resultado.status === "recusado") {
    throw new Error(`Esperava projeto, veio recusa ${resultado.motivo}`);
  }
  return resultado;
}

describe("J. Versão e hash", () => {
  test("hash da versão muda quando uma entrada muda", () => {
    const base = montarVersao({
      modeloId: "estante-baixa",
      modeloVersao: "1.0.0",
      entrada: ENTRADA,
      limitesAplicados: LIMITES,
    });

    const outra = montarVersao({
      modeloId: "estante-baixa",
      modeloVersao: "1.0.0",
      entrada: { ...ENTRADA, alturaMm: 901 },
      limitesAplicados: LIMITES,
    });

    expect(outra.hashVersao).not.toBe(base.hashVersao);
    expect(outra.versao).not.toBe(base.versao);
  });

  test("hash da versão muda quando um limite aplicado muda", () => {
    const base = montarVersao({
      modeloId: "estante-baixa",
      modeloVersao: "1.0.0",
      entrada: ENTRADA,
      limitesAplicados: LIMITES,
    });

    const outro = montarVersao({
      modeloId: "estante-baixa",
      modeloVersao: "1.0.0",
      entrada: ENTRADA,
      limitesAplicados: [{ id: "limite_vao_horizontal_livros", valor: 650 }],
    });

    expect(outro.hashVersao).not.toBe(base.hashVersao);
  });

  test("projeto exibe versão legível no formato estante-baixa@1.0.0+hash", () => {
    const resultado = projeto();
    const esperado = montarVersao({
      modeloId: resultado.projeto.modeloId,
      modeloVersao: resultado.projeto.modeloVersao,
      entrada: resultado.projeto.entrada,
      limitesAplicados: resultado.projeto.limitesUsados,
    });

    expect(resultado.projeto.versao).toMatch(/^estante-baixa@1\.0\.0\+[0-9a-f]{8}$/);
    expect(resultado.projeto.hashVersao).toBe(esperado.hashVersao);
    expect(resultado.projeto.versao).toBe(esperado.versao);
    expect(resultado.projeto.hashVersao).toHaveLength(8);
  });
});
