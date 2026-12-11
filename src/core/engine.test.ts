import { describe, expect, test } from "vitest";

import { gerarProjeto } from "./engine";
import {
  DIMENSOES_ESTANTE_BAIXA,
  ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA,
  FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL,
} from "./limits";
import type { EntradaEstanteBaixa, MaterialId, ResultadoMotor, Sucesso } from "./types";
import { formatarCm, paraCentimetros } from "./units";

const ENTRADA_OURO: EntradaEstanteBaixa = {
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

function entrada(alteracoes: Partial<EntradaEstanteBaixa> = {}): EntradaEstanteBaixa {
  return { ...ENTRADA_OURO, ...alteracoes };
}

function sucesso(resultado: ResultadoMotor): Sucesso {
  if (resultado.status === "recusado") {
    throw new Error(`Esperava projeto, veio recusa ${resultado.motivo}: ${resultado.mensagem}`);
  }
  return resultado;
}

function projetoOuro(): Sucesso {
  return sucesso(gerarProjeto("estante-baixa", entrada()));
}

function peca(sucessoMotor: Sucesso, id: string) {
  const encontrada = sucessoMotor.projeto.pecas.find((item) => item.id === id);
  if (!encontrada) {
    throw new Error(`Peça "${id}" não encontrada`);
  }
  return encontrada;
}

describe("A. Caso-ouro (60 × 90 × 25 cm, MDF 18 mm)", () => {
  test("gera 2 laterais de 900 × 250 mm", () => {
    const laterais = peca(projetoOuro(), "laterais");
    expect(laterais.quantidade).toBe(2);
    expect(laterais.alturaMm).toBe(900);
    expect(laterais.larguraMm).toBe(250);
    expect(laterais.espessuraMm).toBe(18);
    expect(laterais.material).toBe("mdf_estrutural");
  });

  test("gera 4 horizontais de 564 × 250 mm", () => {
    const horizontais = peca(projetoOuro(), "horizontais");
    expect(horizontais.quantidade).toBe(4);
    expect(horizontais.larguraMm).toBe(564);
    expect(horizontais.alturaMm).toBe(250);
    expect(horizontais.espessuraMm).toBe(18);
  });

  test("gera 1 fundo de 600 × 900 mm em MDF 6 mm", () => {
    const fundo = peca(projetoOuro(), "fundo");
    expect(fundo.quantidade).toBe(1);
    expect(fundo.larguraMm).toBe(600);
    expect(fundo.alturaMm).toBe(900);
    expect(fundo.espessuraMm).toBe(6);
    expect(fundo.material).toBe("mdf_fundo");
  });

  test("conta 16 parafusos de estrutura, sem fundo e sem ancoragem", () => {
    const projeto = projetoOuro().projeto;
    const parafusos = projeto.ferragens.find((item) => item.id === "parafusos_estrutura");
    expect(parafusos?.quantidade).toBe(16);
    expect(parafusos?.quantidade).toBe(
      FERRAGEM_PARAFUSOS_POR_PECA_HORIZONTAL.quantidade! * 4,
    );

    const fixacaoFundo = projeto.ferragens.find((item) => item.id === "fixacao_fundo");
    expect(fixacaoFundo?.quantidade).toBeNull();

    const ancoragemNaLista = projeto.ferragens.some((item) =>
      item.id.toLowerCase().includes("ancoragem"),
    );
    expect(ancoragemNaLista).toBe(false);
  });

  test("gera 3 alturas livres de 276 mm", () => {
    expect(projetoOuro().projeto.dimensoes.alturasLivresMm).toEqual([276, 276, 276]);
  });

  test("informa profundidade da estrutura de 250 mm e total de 256 mm", () => {
    const dimensoes = projetoOuro().projeto.dimensoes;
    expect(dimensoes.profundidadeEstruturaMm).toBe(250);
    expect(dimensoes.profundidadeTotalMm).toBe(256);
  });

  test("soma das peças confere com o plano de corte", () => {
    const projeto = projetoOuro().projeto;
    const materiais: MaterialId[] = ["mdf_estrutural", "mdf_fundo"];

    for (const material of materiais) {
      const somaDasPecas = projeto.pecas
        .filter((item) => item.material === material)
        .reduce((total, item) => total + item.quantidade * item.larguraMm * item.alturaMm, 0);

      expect(projeto.planoDeCorte.areaPorMaterialMm2[material]).toBe(somaDasPecas);
      expect(projeto.planoDeCorte.areaPorMaterialMm2[material]).toBeLessThanOrEqual(
        projeto.planoDeCorte.areaChapaPorMaterialMm2[material],
      );

      const chapa = projeto.planoDeCorte.chapas.find((item) => item.material === material);
      expect(projeto.planoDeCorte.areaChapaPorMaterialMm2[material]).toBe(
        chapa!.larguraMm * chapa!.comprimentoMm,
      );
    }

    const quantidadeDaLista = projeto.pecas.reduce((total, item) => total + item.quantidade, 0);
    const quantidadeDoPlano = projeto.planoDeCorte.pecas.reduce(
      (total, item) => total + item.quantidade,
      0,
    );
    expect(quantidadeDoPlano).toBe(quantidadeDaLista);

    for (const pecaDaLista of projeto.pecas) {
      const pecaDoPlano = projeto.planoDeCorte.pecas.find(
        (item) => item.pecaId === pecaDaLista.id,
      );
      expect(pecaDoPlano).toBeDefined();
      expect(pecaDoPlano!.quantidade).toBe(pecaDaLista.quantidade);
      expect(pecaDoPlano!.larguraMm).toBe(pecaDaLista.larguraMm);
      expect(pecaDoPlano!.alturaMm).toBe(pecaDaLista.alturaMm);
    }
  });
});

describe("B. Geometria e arredondamento", () => {
  test("divisão exata de espaços não gera divergência", () => {
    expect(projetoOuro().projeto.divergencias).toEqual([]);
  });

  test("divisão com resto distribui 1 mm e reporta divergência de arredondamento", () => {
    const projeto = sucesso(
      gerarProjeto("estante-baixa", entrada({ espessuraRealMm: 17 })),
    ).projeto;

    expect(projeto.dimensoes.alturasLivresMm).toEqual([278, 277, 277]);
    expect(projeto.dimensoes.alturasLivresMm.reduce((total, item) => total + item, 0)).toBe(832);
    expect(projeto.divergencias).toHaveLength(1);
    expect(projeto.divergencias[0].codigo).toBe("vaos_desiguais_por_arredondamento");
    expect(projeto.divergencias[0].texto).toContain("1 mm");
  });

  test("nenhuma peça sai com medida zero, negativa ou NaN", () => {
    const variacoes: Partial<EntradaEstanteBaixa>[] = [
      {},
      { espessuraRealMm: 17 },
      { espessuraRealMm: 16 },
      { espessuraRealMm: 19 },
      { espessuraFundoMm: 3 },
      { alturaMm: 200 },
      { larguraMm: 300 },
      { profundidadeEstruturaMm: 400 },
    ];

    for (const variacao of variacoes) {
      const projeto = sucesso(gerarProjeto("estante-baixa", entrada(variacao))).projeto;

      for (const item of projeto.pecas) {
        expect(Number.isInteger(item.larguraMm)).toBe(true);
        expect(Number.isInteger(item.alturaMm)).toBe(true);
        expect(Number.isInteger(item.espessuraMm)).toBe(true);
        expect(Number.isFinite(item.larguraMm)).toBe(true);
        expect(Number.isFinite(item.alturaMm)).toBe(true);
        expect(item.larguraMm).toBeGreaterThan(0);
        expect(item.alturaMm).toBeGreaterThan(0);
        expect(item.espessuraMm).toBeGreaterThan(0);
      }

      for (const alturaLivre of projeto.dimensoes.alturasLivresMm) {
        expect(Number.isInteger(alturaLivre)).toBe(true);
        expect(alturaLivre).toBeGreaterThan(0);
      }
    }
  });

  test("nenhuma peça excede a chapa proposta", () => {
    const projeto = projetoOuro().projeto;

    for (const item of projeto.pecas) {
      const chapa = projeto.planoDeCorte.chapas.find(
        (candidata) => candidata.material === item.material,
      );
      expect(chapa).toBeDefined();

      const maiorPeca = Math.max(item.larguraMm, item.alturaMm);
      const menorPeca = Math.min(item.larguraMm, item.alturaMm);
      const maiorChapa = Math.max(chapa!.larguraMm, chapa!.comprimentoMm);
      const menorChapa = Math.min(chapa!.larguraMm, chapa!.comprimentoMm);

      expect(maiorPeca).toBeLessThanOrEqual(maiorChapa);
      expect(menorPeca).toBeLessThanOrEqual(menorChapa);
      expect(item.espessuraMm).toBeLessThanOrEqual(chapa!.espessuraMm);
    }
  });

  test("formata centímetros com 1 decimal sem arredondar o cálculo", () => {
    expect(formatarCm(276)).toBe("27,6");
    expect(formatarCm(600)).toBe("60,0");
    expect(formatarCm(564)).toBe("56,4");
    expect(formatarCm(565)).toBe("56,5");
    expect(formatarCm(0)).toBe("0,0");
    expect(paraCentimetros(276)).toBe(27.6);
  });
});

describe("C. Vão horizontal (limite de carga)", () => {
  test("aceita vão horizontal de 600 mm", () => {
    const resultado = sucesso(gerarProjeto("estante-baixa", entrada({ larguraMm: 636 })));
    expect(resultado.projeto.dimensoes.vaoHorizontalMm).toBe(600);
  });

  test("bloqueia vão horizontal de 601 mm com motivo vao_horizontal_excede_limite", () => {
    const resultado = gerarProjeto("estante-baixa", entrada({ larguraMm: 637 }));
    expect(resultado.status).toBe("recusado");
    if (resultado.status !== "recusado") {
      throw new Error("Esperava recusa");
    }
    expect(resultado.motivo).toBe("vao_horizontal_excede_limite");
    expect(resultado.mensagem).toContain("601");
  });

  test("recusa informa a largura máxima permitida (636 mm com chapa de 18 mm)", () => {
    const resultado = gerarProjeto("estante-baixa", entrada({ larguraMm: 800 }));
    expect(resultado.status).toBe("recusado");
    if (resultado.status !== "recusado") {
      throw new Error("Esperava recusa");
    }
    expect(resultado.alternativas.join(" ")).toContain("636");
  });

  test("projeto declara que o limite de vão foi aplicado a todos os usos", () => {
    const usos: EntradaEstanteBaixa["uso"][] = ["livros", "decoracao", "eletronicos", "outros"];

    for (const uso of usos) {
      const projeto = sucesso(gerarProjeto("estante-baixa", entrada({ uso }))).projeto;
      const limite = projeto.limitesUsados.find(
        (item) => item.id === "limite_vao_horizontal_livros",
      );

      expect(limite).toBeDefined();
      expect(limite!.validado).toBe(false);
      expect(limite!.origem).toBe("briefing");
      expect(limite!.nota).toContain("todos os usos");

      for (const aplicado of projeto.limitesUsados) {
        expect(aplicado.validado).toBe(false);
        expect(["briefing", "gestor", "proposta"]).toContain(aplicado.origem);
        expect(aplicado.nota.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe("D. Ancoragem", () => {
  test("não ancora estante de 600 mm sem crianças ou pets", () => {
    const resultado = sucesso(
      gerarProjeto(
        "estante-baixa",
        entrada({ alturaMm: 600, criancasOuPets: false }),
      ),
    );
    expect(resultado.projeto.ancoragem.obrigatoria).toBe(false);
    expect(resultado.projeto.ancoragem.motivos).toEqual([]);
  });

  test("ancora estante de 601 mm", () => {
    const resultado = sucesso(gerarProjeto("estante-baixa", entrada({ alturaMm: 601 })));
    expect(resultado.projeto.ancoragem.obrigatoria).toBe(true);
    expect(resultado.projeto.ancoragem.motivos.length).toBeGreaterThan(0);
  });

  test("ancora estante de 400 mm quando há crianças ou pets", () => {
    const resultado = sucesso(
      gerarProjeto(
        "estante-baixa",
        entrada({ alturaMm: 400, criancasOuPets: true }),
      ),
    );
    expect(resultado.projeto.ancoragem.obrigatoria).toBe(true);
    expect(resultado.projeto.ancoragem.motivos.join(" ")).toContain("crianças");
  });

  test("registra a regra de crianças e pets como origem gestor e não validada", () => {
    const projeto = sucesso(
      gerarProjeto(
        "estante-baixa",
        entrada({ alturaMm: 400, criancasOuPets: true }),
      ),
    ).projeto;

    const regra = projeto.limitesUsados.find(
      (item) => item.id === "regra_ancoragem_criancas_pets",
    );
    expect(regra).toBeDefined();
    expect(regra!.origem).toBe("gestor");
    expect(regra!.validado).toBe(false);
    expect(regra!.valor).toBeNull();
  });
});

describe("E. Espessura e profundidade", () => {
  test("aceita somente chapa estrutural nominal de 18 mm no MVP", () => {
    expect(ESPESSURA_NOMINAL_ESTRUTURAL_ACEITA.aceitasMm).toEqual([18]);

    const resultado = sucesso(gerarProjeto("estante-baixa", entrada({ espessuraNominalMm: 18 })));
    const limite = resultado.projeto.limitesUsados.find(
      (item) => item.id === "espessura_nominal_estrutural_aceita",
    );
    expect(limite).toBeDefined();
    expect(limite!.valor).toBe(18);
    expect(limite!.validado).toBe(false);
  });

  test("bloqueia chapa estrutural nominal de 15 mm e de 25 mm até validação", () => {
    for (const espessura of [15, 25]) {
      const resultado = gerarProjeto(
        "estante-baixa",
        entrada({ espessuraNominalMm: espessura, espessuraRealMm: espessura }),
      );
      expect(resultado.status).toBe("recusado");
      if (resultado.status !== "recusado") {
        throw new Error("Esperava recusa");
      }
      expect(resultado.motivo).toBe("espessura_nominal_nao_suportada");
    }
  });

  test("aceita espessura real medida de 17 mm e recalcula as peças com ela", () => {
    const projeto = sucesso(
      gerarProjeto("estante-baixa", entrada({ espessuraRealMm: 17 })),
    ).projeto;

    const laterais = projeto.pecas.find((item) => item.id === "laterais");
    const horizontais = projeto.pecas.find((item) => item.id === "horizontais");

    expect(laterais?.espessuraMm).toBe(17);
    expect(horizontais?.larguraMm).toBe(566);
    expect(projeto.dimensoes.alturasLivresMm).toEqual([278, 277, 277]);
  });

  test("recusa espessura real medida fora da faixa proposta (15 e 20 mm)", () => {
    for (const espessuraRealMm of [15, 20]) {
      const resultado = gerarProjeto(
        "estante-baixa",
        entrada({ espessuraRealMm }),
      );
      expect(resultado.status).toBe("recusado");
      if (resultado.status !== "recusado") {
        throw new Error("Esperava recusa");
      }
      expect(resultado.motivo).toBe("espessura_real_fora_da_faixa");
    }

    const decimal = gerarProjeto("estante-baixa", entrada({ espessuraRealMm: 17.5 }));
    expect(decimal.status).toBe("recusado");
    if (decimal.status !== "recusado") {
      throw new Error("Esperava recusa");
    }
    expect(decimal.motivo).toBe("espessura_real_decimal");
  });

  test("recalcula a largura das horizontais ao trocar a espessura real da chapa", () => {
    const com18 = sucesso(
      gerarProjeto("estante-baixa", entrada({ espessuraRealMm: 18 })),
    );
    const com17 = sucesso(
      gerarProjeto("estante-baixa", entrada({ espessuraRealMm: 17 })),
    );

    expect(peca(com18, "horizontais").larguraMm).toBe(564);
    expect(peca(com17, "horizontais").larguraMm).toBe(566);
  });

  test("recalcula a profundidade total ao trocar a espessura do fundo", () => {
    const fundo3 = sucesso(
      gerarProjeto("estante-baixa", entrada({ espessuraFundoMm: 3 })),
    );
    const fundo6 = sucesso(
      gerarProjeto("estante-baixa", entrada({ espessuraFundoMm: 6 })),
    );

    expect(fundo3.projeto.dimensoes.profundidadeTotalMm).toBe(253);
    expect(fundo6.projeto.dimensoes.profundidadeTotalMm).toBe(256);
  });

  test("avisa quando a espessura real difere da nominal", () => {
    const projeto = sucesso(
      gerarProjeto("estante-baixa", entrada({ espessuraRealMm: 17 })),
    ).projeto;

    const aviso = projeto.avisos.find(
      (item) => item.id === "espessura_real_diferente_da_nominal",
    );
    expect(aviso).toBeDefined();
    expect(aviso!.texto).toContain("17");
    expect(aviso!.texto).toContain("18");

    const iguais = sucesso(gerarProjeto("estante-baixa", entrada())).projeto;
    expect(
      iguais.avisos.some((item) => item.id === "espessura_real_diferente_da_nominal"),
    ).toBe(false);
  });
});

describe("F. Entradas e faixas propostas", () => {
  test("recusa dimensões fora das faixas propostas de largura, altura e profundidade", () => {
    const foraDaFaixa: Partial<EntradaEstanteBaixa>[] = [
      { larguraMm: 299 },
      { larguraMm: 1201 },
      { alturaMm: 199 },
      { alturaMm: 1201 },
      { profundidadeEstruturaMm: 149 },
      { profundidadeEstruturaMm: 401 },
      { larguraMm: 600.5 },
    ];

    for (const alteracao of foraDaFaixa) {
      const resultado = gerarProjeto("estante-baixa", entrada(alteracao));
      expect(resultado.status).toBe("recusado");
      if (resultado.status !== "recusado") {
        throw new Error("Esperava recusa");
      }
      expect(resultado.motivo).toBe("dimensao_fora_da_faixa");
    }

    expect(DIMENSOES_ESTANTE_BAIXA.larguraMm).toEqual({ min: 300, max: 1200 });
  });

  test("recusa entrada inválida (zero, negativo, texto) com código de motivo", () => {
    const invalidas: unknown[] = [
      entrada({ larguraMm: 0 }),
      entrada({ alturaMm: -1 }),
      { ...entrada(), larguraMm: "600" },
      {},
    ];

    for (const invalida of invalidas) {
      const resultado = gerarProjeto("estante-baixa", invalida);
      expect(resultado.status).toBe("recusado");
      if (resultado.status !== "recusado") {
        throw new Error("Esperava recusa");
      }
      expect(resultado.motivo).toBe("entrada_invalida");
    }
  });

  test("toda recusa traz alternativa ou próximo passo", () => {
    const recusas: ResultadoMotor[] = [
      gerarProjeto("modelo-que-nao-existe", entrada()),
      gerarProjeto("estante-baixa", {}),
      gerarProjeto("estante-baixa", entrada({ espessuraNominalMm: 15, espessuraRealMm: 15 })),
      gerarProjeto("estante-baixa", entrada({ espessuraRealMm: 20 })),
      gerarProjeto("estante-baixa", entrada({ espessuraFundoMm: 4 })),
      gerarProjeto("estante-baixa", entrada({ prateleiras: 3 })),
      gerarProjeto("estante-baixa", entrada({ larguraMm: 299 })),
      gerarProjeto("estante-baixa", entrada({ larguraMm: 800 })),
    ];

    for (const resultado of recusas) {
      expect(resultado.status).toBe("recusado");
      if (resultado.status !== "recusado") {
        throw new Error("Esperava recusa");
      }
      expect(resultado.mensagem.trim().length).toBeGreaterThan(0);
      expect(resultado.alternativas.length).toBeGreaterThan(0);
      for (const alternativa of resultado.alternativas) {
        expect(alternativa.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe("G. Ferragens e parede", () => {
  test("ancoragem traz aviso sobre fiação e encanamento antes de furar", () => {
    const projeto = sucesso(
      gerarProjeto("estante-baixa", entrada({ alturaMm: 601 })),
    ).projeto;

    const aviso = projeto.avisos.find((item) => item.id === "aviso_instalacoes_parede");
    expect(aviso).toBeDefined();
    expect(aviso!.texto).toContain("fiação");
    expect(aviso!.texto).toContain("encanamento");

    const passoAncorar = projeto.passos.find((item) => item.id === "ancorar");
    expect(passoAncorar).toBeDefined();
    expect(passoAncorar!.alerta).toContain("fiação");
    expect(passoAncorar!.alerta).toContain("encanamento");
  });
});

describe("H. Peso informado", () => {
  test("peso informado não entra em nenhum cálculo e devolve status precisa_revisao", () => {
    const semPeso = sucesso(gerarProjeto("estante-baixa", entrada()));
    const comPeso = sucesso(
      gerarProjeto("estante-baixa", entrada({ pesoInformadoKg: 30 })),
    );

    expect(comPeso.status).toBe("precisa_revisao");
    expect(comPeso.motivosRevisao.length).toBeGreaterThan(0);
    expect(comPeso.projeto.entrada.pesoInformadoKg).toBe(30);

    expect(comPeso.projeto.dimensoes).toEqual(semPeso.projeto.dimensoes);
    expect(comPeso.projeto.pecas).toEqual(semPeso.projeto.pecas);
    expect(comPeso.projeto.ferragens).toEqual(semPeso.projeto.ferragens);
    expect(comPeso.projeto.planoDeCorte).toEqual(semPeso.projeto.planoDeCorte);
  });
});

describe("K. Determinismo", () => {
  test("mesma entrada gera saída idêntica", () => {
    const primeira = gerarProjeto("estante-baixa", entrada());
    const segunda = gerarProjeto("estante-baixa", entrada());
    expect(segunda).toEqual(primeira);
  });
});
