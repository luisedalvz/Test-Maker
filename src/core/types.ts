/** Tipos do domínio. Tudo serializável — nada de classe, nada de banco. */

import type { Origem } from "./limits";

export type Uso = "livros" | "decoracao" | "eletronicos" | "outros";

export type EntradaEstanteBaixa = {
  larguraMm: number;
  alturaMm: number;
  profundidadeEstruturaMm: number;
  espessuraNominalMm: number;
  espessuraRealMm: number;
  espessuraFundoMm: number;
  prateleiras: number;
  uso: Uso;
  criancasOuPets: boolean;
  pesoInformadoKg: number | null;
};

export type MaterialId = "mdf_estrutural" | "mdf_fundo";

export type Peca = {
  id: string;
  nome: string;
  quantidade: number;
  larguraMm: number;
  alturaMm: number;
  espessuraMm: number;
  material: MaterialId;
  nota?: string;
};

export type Chapa = {
  id: string;
  material: MaterialId;
  nome: string;
  larguraMm: number;
  comprimentoMm: number;
  espessuraMm: number;
  validado: false;
};

export type PecaCorte = {
  pecaId: string;
  nome: string;
  quantidade: number;
  larguraMm: number;
  alturaMm: number;
  espessuraMm: number;
  material: MaterialId;
};

export type Ferragem = {
  id: string;
  descricao: string;
  quantidade: number | null;
  onde: string;
  especificacao: string | null;
  nota: string;
};

export type Ancoragem = {
  obrigatoria: boolean;
  motivos: string[];
  pontos: string | null;
  nota: string;
};

export type Aviso = {
  id: string;
  tipo: "seguranca" | "informativo";
  texto: string;
};

export type LimiteAplicado = {
  id: string;
  valor: number | string | null;
  unidade: string;
  validado: false;
  origem: Origem;
  nota: string;
};

export type Divergencia = {
  codigo: "vaos_desiguais_por_arredondamento";
  texto: string;
};

export type Passo = {
  id: string;
  numero: number;
  titulo: string;
  /** Uma única ação, em uma frase. */
  acao: string;
  ilustracaoId: string;
  alerta: string | null;
  checagem: string;
  licaoId: LicaoId;
};

export type LicaoId = "seguranca" | "medicao" | "materiais" | "unioes" | "acabamento";

export type Estimativas = {
  dificuldade: string;
  tempoMinMin: number;
  tempoMinMax: number;
  custoMinBRL: number;
  custoMaxBRL: number;
  nota: string;
};

export type Projeto = {
  modeloId: string;
  modeloVersao: string;
  /** `modelo@versao+hash` */
  versao: string;
  hashVersao: string;
  entrada: EntradaEstanteBaixa;
  dimensoes: {
    larguraMm: number;
    alturaMm: number;
    profundidadeEstruturaMm: number;
    profundidadeTotalMm: number;
    vaoHorizontalMm: number;
    alturasLivresMm: number[];
  };
  pecas: Peca[];
  planoDeCorte: {
    chapas: Chapa[];
    pecas: PecaCorte[];
    areaPorMaterialMm2: Record<MaterialId, number>;
    areaChapaPorMaterialMm2: Record<MaterialId, number>;
  };
  ferragens: Ferragem[];
  ancoragem: Ancoragem;
  avisos: Aviso[];
  estimativas: Estimativas;
  passos: Passo[];
  limitesUsados: LimiteAplicado[];
  divergencias: Divergencia[];
  /** Texto do selo, ou `null` quando tudo estiver validado. */
  selo: string | null;
};

export type MotivoRecusa =
  | "modelo_inexistente"
  | "entrada_invalida"
  | "espessura_nominal_nao_suportada"
  | "espessura_real_decimal"
  | "espessura_real_fora_da_faixa"
  | "espessura_fundo_nao_suportada"
  | "prateleiras_nao_suportadas"
  | "dimensao_fora_da_faixa"
  | "vao_horizontal_excede_limite";

export type Recusa = {
  status: "recusado";
  motivo: MotivoRecusa;
  mensagem: string;
  alternativas: string[];
  detalhes?: string[];
};

export type Sucesso = {
  status: "ok" | "precisa_revisao";
  projeto: Projeto;
  motivosRevisao: string[];
};

export type ResultadoMotor = Recusa | Sucesso;

/** Saída parcial do modelo: tudo que é geometria, antes de limites e selo. */
export type GeometriaEstanteBaixa = {
  dimensoes: Projeto["dimensoes"];
  pecas: Peca[];
  planoDeCorte: Projeto["planoDeCorte"];
  ferragens: Ferragem[];
  divergencias: Divergencia[];
};
