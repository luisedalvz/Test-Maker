import { defineConfig } from "vitest/config";

/**
 * Testes do motor de regras: ambiente Node puro, sem DOM e sem banco.
 * O motor (`src/core`) não pode depender de Next.js, React ou Prisma.
 *
 * `resolve.tsconfigPaths` (nativo do Vite) resolve o alias `@/*` do tsconfig
 * sem plugin extra.
 */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
