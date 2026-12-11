/**
 * Demo do caso-ouro, sem Next.js e sem banco.
 * Rodar com `npm run demo`.
 *
 * Entrada: 60 × 90 × 25 cm, MDF nominal 18 mm (real 18), fundo 6 mm, 2 prateleiras.
 */

import { gerarProjeto } from "../src/core/engine";
import type { EntradaEstanteBaixa } from "../src/core/types";
import { formatarCm } from "../src/core/units";

const entrada: EntradaEstanteBaixa = {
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

const resultado = gerarProjeto("estante-baixa", entrada);

if (resultado.status === "recusado") {
  console.error(`RECUSADO (${resultado.motivo}): ${resultado.mensagem}`);
  for (const alternativa of resultado.alternativas) {
    console.error(`  - ${alternativa}`);
  }
  process.exitCode = 1;
} else {
  const { projeto, status, motivosRevisao } = resultado;

  console.log("=== Caso-ouro: estante baixa ===");
  console.log(
    `Entrada: ${formatarCm(projeto.dimensoes.larguraMm)} × ${formatarCm(
      projeto.dimensoes.alturaMm,
    )} × ${formatarCm(projeto.dimensoes.profundidadeEstruturaMm)} cm`,
  );
  console.log(
    `Chapa: nominal ${entrada.espessuraNominalMm} mm, real ${entrada.espessuraRealMm} mm; fundo ${entrada.espessuraFundoMm} mm`,
  );
  console.log("");

  console.log("Peças:");
  for (const peca of projeto.pecas) {
    const espessura = `${peca.espessuraMm} mm`;
    console.log(
      `  ${peca.quantidade}× ${peca.nome}: ${formatarCm(peca.larguraMm)} × ${formatarCm(
        peca.alturaMm,
      )} cm (${espessura}, ${peca.material})`,
    );
  }
  console.log("");

  const alturas = projeto.dimensoes.alturasLivresMm
    .map((altura) => `${formatarCm(altura)} cm`)
    .join(", ");
  console.log(`Alturas livres: ${alturas}`);
  console.log(`Vão horizontal: ${formatarCm(projeto.dimensoes.vaoHorizontalMm)} cm`);
  console.log(
    `Profundidade: estrutura ${formatarCm(
      projeto.dimensoes.profundidadeEstruturaMm,
    )} cm, total ${formatarCm(projeto.dimensoes.profundidadeTotalMm)} cm`,
  );
  console.log("");

  console.log("Ferragens:");
  for (const ferragem of projeto.ferragens) {
    const quantidade = ferragem.quantidade === null ? "a confirmar" : `${ferragem.quantidade}`;
    console.log(`  ${ferragem.descricao}: ${quantidade} (${ferragem.onde})`);
  }
  console.log("");

  console.log(
    `Ancoragem: ${projeto.ancoragem.obrigatoria ? "obrigatória" : "não obrigatória"}`,
  );
  console.log(`Passos: ${projeto.passos.length}`);
  console.log(`Versão: ${projeto.versao}`);
  console.log(`Status: ${status}`);
  if (motivosRevisao.length > 0) {
    for (const motivo of motivosRevisao) {
      console.log(`  Revisão: ${motivo}`);
    }
  }
  console.log(`Divergências: ${projeto.divergencias.length}`);
  console.log("");

  console.log(`Selo: ${projeto.selo ?? "(sem selo)"}`);
  console.log("Corte na loja: nenhum passo manda serrar.");
}
