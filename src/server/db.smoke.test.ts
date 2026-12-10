import { describe, expect, it } from "vitest";

/**
 * Verificação manual de que o banco local responde pelo Prisma Client.
 * Fica fora do `npm test` normal (pula sem DB_SMOKE) para os testes do motor
 * continuarem sem banco. Rode com:
 *
 *   $env:DB_SMOKE="1"; npm test -- src/server
 *
 * O import do client é dinâmico de propósito: sem DB_SMOKE, `src/server/db` nem
 * é carregado e o Vitest não precisa de DATABASE_URL.
 */
describe.skipIf(!process.env.DB_SMOKE)("banco local (smoke)", () => {
  it("conecta e conta os projetos", async () => {
    process.env.DATABASE_URL ??= "file:./prisma/dev.db";
    const { prisma } = await import("./db");

    const total = await prisma.projeto.count();
    expect(total).toBeGreaterThanOrEqual(0);
  });
});
