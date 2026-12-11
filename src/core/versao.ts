/**
 * Versão do projeto.
 * O hash cobre: entradas do usuário + limites aplicados (id e valor) + versão do modelo.
 * Mudou uma medida ou um limite => muda a versão => tutorial avisa sobre correção.
 */

import type { MaterialId } from "./types";

export type EntradaParaHash = {
  modeloId: string;
  modeloVersao: string;
  entrada: Record<string, unknown> | object;
  limitesAplicados: ReadonlyArray<{ id: string; valor: number | string | null }>;
};

/** JSON canônico: chaves ordenadas, para o hash não depender da ordem do objeto. */
export function canonico(valor: unknown): string {
  if (valor === null || valor === undefined) {
    return "null";
  }
  if (typeof valor === "number" || typeof valor === "boolean" || typeof valor === "string") {
    return JSON.stringify(valor);
  }
  if (Array.isArray(valor)) {
    return `[${valor.map(canonico).join(",")}]`;
  }
  if (typeof valor === "object") {
    const registro = valor as Record<string, unknown>;
    const chaves = Object.keys(registro).sort();
    return `{${chaves.map((chave) => `${JSON.stringify(chave)}:${canonico(registro[chave])}`).join(",")}}`;
  }

  return JSON.stringify(String(valor));
}

/** djb2 em hexa, 8 caracteres. Determinístico e independente de plataforma. */
export function hashDjb2(texto: string): string {
  let hash = 5381;
  for (let indice = 0; indice < texto.length; indice += 1) {
    hash = ((hash << 5) + hash + texto.charCodeAt(indice)) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export function hashDoProjeto(entrada: EntradaParaHash): string {
  return hashDjb2(
    canonico({
      modeloId: entrada.modeloId,
      modeloVersao: entrada.modeloVersao,
      entrada: entrada.entrada,
      limitesAplicados: entrada.limitesAplicados.map((limite) => ({
        id: limite.id,
        valor: limite.valor,
      })),
    }),
  );
}

export function montarVersao(
  entrada: EntradaParaHash,
): { hashVersao: string; versao: string } {
  const hashVersao = hashDoProjeto(entrada);
  return {
    hashVersao,
    versao: `${entrada.modeloId}@${entrada.modeloVersao}+${hashVersao}`,
  };
}

/** Só para leitura: garante que os materiais conhecidos estão cobertos. */
export const MATERIAIS: readonly MaterialId[] = ["mdf_estrutural", "mdf_fundo"];
