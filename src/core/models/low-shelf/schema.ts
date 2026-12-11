import { z } from "zod";

/**
 * Validação de ENTRADA do questionário da estante baixa.
 * Só checa forma (número positivo, uso conhecido). Regra de engenharia fica no motor.
 */
export const entradaEstanteBaixaSchema = z.object({
  larguraMm: z.number().positive(),
  alturaMm: z.number().positive(),
  profundidadeEstruturaMm: z.number().positive(),
  espessuraNominalMm: z.number().positive(),
  espessuraRealMm: z.number().positive(),
  espessuraFundoMm: z.number().positive(),
  prateleiras: z.number().positive(),
  uso: z.enum(["livros", "decoracao", "eletronicos", "outros"]),
  criancasOuPets: z.boolean().default(false),
  pesoInformadoKg: z.number().positive().nullable().default(null),
});
