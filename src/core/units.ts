/**
 * Utilitários de unidade e divisão.
 * Regra: cálculo em milímetros INTEIROS; centímetros só na formatação, 1 decimal.
 * Nenhum arredondamento acontece no meio do cálculo.
 */

/** Converte mm para cm, sem arredondar (pode gerar decimal — uso só de exibição). */
export function paraCentimetros(mm: number): number {
  return mm / 10;
}

/**
 * Formata mm como centímetros com 1 decimal, exato e sem arredondamento.
 * 276 → "27,6" · 600 → "60,0" · 564 → "56,4"
 */
export function formatarCm(mm: number): string {
  if (!Number.isFinite(mm)) {
    throw new Error(`Medida inválida para formatação: ${mm}`);
  }

  const sinal = mm < 0 ? "-" : "";
  const absoluto = Math.abs(mm);
  const inteiro = Math.floor(absoluto / 10);
  const decimo = absoluto % 10;

  return `${sinal}${inteiro},${decimo}`;
}

export type DivisaoIgual = {
  /** Partes em mm, da primeira (topo) para a última (base). */
  partesMm: number[];
  /** Sobra distribuída, em mm (1 mm por parte, começando pelo topo). */
  restoMm: number;
};

/**
 * Divide `totalMm` em `partes` iguais em mm inteiros.
 * A sobra (`resto`) é distribuída 1 mm por parte, de cima para baixo, e é sempre
 * reportada — nunca escondida nem truncada.
 */
export function dividirIgual(totalMm: number, partes: number): DivisaoIgual {
  if (!Number.isInteger(totalMm) || totalMm < 0) {
    throw new Error(`Total inválido para divisão: ${totalMm}`);
  }
  if (!Number.isInteger(partes) || partes < 1) {
    throw new Error(`Número de partes inválido: ${partes}`);
  }

  const base = Math.floor(totalMm / partes);
  const restoMm = totalMm - base * partes;

  const partesMm = Array.from({ length: partes }, (_, indice) =>
    indice < restoMm ? base + 1 : base,
  );

  return { partesMm, restoMm };
}
