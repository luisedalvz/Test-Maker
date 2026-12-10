import { DIMENSOES_ESTANTE_BAIXA, LIMITE_VAO_HORIZONTAL_LIVROS } from "@/core/limits";

const fases = [
  { n: 1, nome: "Estrutura e regras", status: "concluída" as const },
  { n: 2, nome: "Motor da estante baixa", status: "próxima" as const },
  { n: 3, nome: "Questionário e desenho", status: "pendente" as const },
  { n: 4, nome: "Tutorial e impressão", status: "pendente" as const },
  { n: 5, nome: "Foto e interpretação", status: "pendente" as const },
  { n: 6, nome: "Painel de revisão", status: "pendente" as const },
  { n: 7, nome: "Lições", status: "pendente" as const },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-zinc-500">
          MVP · estante baixa · uso interno
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Móveis DIY, com medidas que fazem sentido
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          Protótipo em construção. Nesta versão não há projeto gerado, nem tutorial.
        </p>
      </header>

      <div
        role="alert"
        className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
      >
        Protótipo: não use para construir
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Fases
        </h2>
        <ol className="flex flex-col gap-2">
          {fases.map((fase) => (
            <li
              key={fase.n}
              className="flex items-baseline justify-between gap-3 rounded-md border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800"
            >
              <span>
                <span className="font-mono text-xs text-zinc-500">{fase.n}.</span>{" "}
                {fase.nome}
              </span>
              <span
                className={
                  fase.status === "concluída"
                    ? "text-xs font-medium text-emerald-700 dark:text-emerald-400"
                    : fase.status === "próxima"
                      ? "text-xs font-medium text-amber-700 dark:text-amber-400"
                      : "text-xs text-zinc-400"
                }
              >
                {fase.status}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2 rounded-lg bg-zinc-100 px-4 py-3 text-xs leading-relaxed text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
        <p>
          Limites provisórios: vão horizontal de{" "}
          <strong>{LIMITE_VAO_HORIZONTAL_LIVROS.valorMm} mm</strong> para livros (ainda não
          validado) e largura de entrada de {DIMENSOES_ESTANTE_BAIXA.larguraMm.min}–
          {DIMENSOES_ESTANTE_BAIXA.larguraMm.max} mm (proposta).
        </p>
        <p>
          Pendências de marcenaria em <code>PENDENCIAS.md</code>. Nenhum corte é feito pela
          pessoa: todo corte é feito na loja.
        </p>
      </section>
    </main>
  );
}
