import { describe, expect, test } from "vitest";

import { gerarProjeto } from "../../engine";
import type { EntradaEstanteBaixa, LicaoId, Sucesso } from "../../types";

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

const LICOES: LicaoId[] = ["seguranca", "medicao", "materiais", "unioes", "acabamento"];

function projeto(alteracoes: Partial<EntradaEstanteBaixa> = {}): Sucesso {
  const resultado = gerarProjeto("estante-baixa", { ...ENTRADA, ...alteracoes });
  if (resultado.status === "recusado") {
    throw new Error(`Esperava projeto, veio recusa ${resultado.motivo}`);
  }
  return resultado;
}

describe("L. Passos do tutorial", () => {
  test("cada passo tem uma única ação, checagem e link de lição", () => {
    const passos = projeto().projeto.passos;
    expect(passos.length).toBeGreaterThan(0);

    const ids = passos.map((passo) => passo.id);
    expect(new Set(ids).size).toBe(ids.length);

    const conferirPecas = passos.find((passo) => passo.id === "conferir-pecas");
    expect(conferirPecas?.acao).toContain("7 peças");

    passos.forEach((passo, indice) => {
      expect(passo.numero).toBe(indice + 1);
      expect(passo.titulo.trim().length).toBeGreaterThan(0);
      expect(passo.acao.trim().length).toBeGreaterThan(0);
      expect(passo.checagem.trim().length).toBeGreaterThan(0);
      expect(passo.ilustracaoId.trim().length).toBeGreaterThan(0);
      expect(LICOES).toContain(passo.licaoId);
      expect(passo.alerta === null || passo.alerta.trim().length > 0).toBe(true);

      const texto = `${passo.titulo} ${passo.acao} ${passo.alerta ?? ""}`.toLowerCase();
      expect(texto).not.toContain("serr");
    });
  });

  test("passo de furar parede inclui alerta de fiação e encanamento", () => {
    const passoAncorar = projeto({ alturaMm: 601 }).projeto.passos.find(
      (passo) => passo.id === "ancorar",
    );

    expect(passoAncorar).toBeDefined();
    expect(passoAncorar!.alerta).toContain("fiação");
    expect(passoAncorar!.alerta).toContain("encanamento");
  });

  test("passo com poeira inclui óculos e máscara PFF2", () => {
    const passoPoeira = projeto().projeto.passos.find(
      (passo) => passo.id === "limpar-poeira",
    );

    expect(passoPoeira).toBeDefined();
    expect(passoPoeira!.alerta).toContain("óculos");
    expect(passoPoeira!.alerta).toContain("PFF2");
  });
});
