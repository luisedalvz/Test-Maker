import { AVISO_INSTALACOES_PAREDE, REGRA_EPI_POEIRA } from "../../limits";
import type {
  Ancoragem,
  EntradaEstanteBaixa,
  LicaoId,
  Passo,
  Projeto,
} from "../../types";
import { formatarCm } from "../../units";

function listaCm(valores: readonly number[]): string {
  const textos = valores.map((valor) => `${formatarCm(valor)} cm`);
  if (textos.length <= 1) {
    return textos.join("");
  }
  return `${textos.slice(0, -1).join(", ")} e ${textos[textos.length - 1]}`;
}

function passo(
  numero: number,
  id: string,
  titulo: string,
  acao: string,
  ilustracaoId: string,
  checagem: string,
  licaoId: LicaoId,
  alerta: string | null = null,
): Passo {
  return { id, numero, titulo, acao, ilustracaoId, alerta, checagem, licaoId };
}

/**
 * Passos do tutorial, em template preenchido pelo motor.
 * Cada passo tem UMA ação, uma checagem, uma lição e (quando aplicável) um alerta.
 * Nenhum passo manda serrar: corte é na loja.
 */
export function gerarPassos(
  entrada: EntradaEstanteBaixa,
  dimensoes: Projeto["dimensoes"],
  ancoragem: Ancoragem,
): Passo[] {
  const laterais = dimensoes.alturaMm;
  const profundidade = dimensoes.profundidadeEstruturaMm;
  const horizontais = dimensoes.vaoHorizontalMm;
  const fundoLargura = dimensoes.larguraMm;
  const fundoAltura = dimensoes.alturaMm;
  const totalPecas = entrada.prateleiras + 5;

  const passos: Passo[] = [
    passo(
      1,
      "conferir-pecas",
      "Conferir as peças",
      `Confira se as ${totalPecas} peças chegaram com as medidas do plano de corte: 2 laterais de ${formatarCm(laterais)} × ${formatarCm(profundidade)} cm, ${entrada.prateleiras + 2} horizontais de ${formatarCm(horizontais)} × ${formatarCm(profundidade)} cm e 1 fundo de ${formatarCm(fundoLargura)} × ${formatarCm(fundoAltura)} cm.`,
      "pecas-espalhadas",
      "Todas as peças batem com o plano de corte e nenhuma borda está quebrada.",
      "materiais",
    ),
    passo(
      2,
      "separar-ferramentas",
      "Separar ferramentas e proteção",
      "Separe as ferramentas da lista e o equipamento de proteção antes de abrir a embalagem dos parafusos.",
      "ferramentas-epi",
      "Tudo o que você vai usar está ao alcance, sem precisar subir em nada.",
      "seguranca",
    ),
    passo(
      3,
      "marcar-prateleiras",
      "Marcar as prateleiras",
      `Marque nas duas laterais as alturas livres de ${listaCm(dimensoes.alturasLivresMm)}, medidas a partir da face interna da base.`,
      "marcacao-lateral",
      "As marcas estão nas duas laterais, nas mesmas alturas, e conferem com o desenho.",
      "medicao",
    ),
    passo(
      4,
      "montar-estrutura",
      "Montar a estrutura",
      "Fixe as peças horizontais nas duas laterais, começando pela base e seguindo as marcas.",
      "estrutura-montada",
      "A estrutura fica reta, sem folga nas uniões, e não balança ao apoiar as mãos.",
      "unioes",
      "Tipo de parafuso, bitola e pré-furação aguardam validação do marceneiro (P-06).",
    ),
    passo(
      5,
      "fixar-fundo",
      "Fixar o fundo",
      `Fixe o fundo de ${formatarCm(fundoLargura)} × ${formatarCm(fundoAltura)} cm na face traseira, mantendo o conjunto no esquadro.`,
      "fundo-traseiro",
      "O fundo cobre as laterais por trás e o móvel não torce ao empurrar de lado.",
      "unioes",
      "A forma de fixar o fundo (prego, parafuso ou canaleta) será definida pelo marceneiro (P-14).",
    ),
    passo(
      6,
      "posicionar",
      "Levar para o lugar",
      "Leve a estante montada ao local definitivo com a ajuda de outra pessoa.",
      "movel-no-local",
      "O móvel está na posição final, encostado na parede e em piso nivelado.",
      "seguranca",
    ),
  ];

  if (ancoragem.obrigatoria) {
    passos.push(
      passo(
        passos.length + 1,
        "ancorar",
        "Ancorar na parede",
        "Ancore a estante na parede usando a fixação indicada pelo marceneiro.",
        "ancoragem-parede",
        "A estante não tomba ao puxar a parte de cima com as duas mãos.",
        "seguranca",
        AVISO_INSTALACOES_PAREDE.texto,
      ),
    );
  }

  passos.push(
    passo(
      passos.length + 1,
      "limpar-poeira",
      "Limpar a poeira",
      "Limpe a poeira das peças com pano úmido, sem espalhar para os ambientes vizinhos.",
      "limpeza-poeira",
      "As superfícies estão limpas e o ambiente foi ventilado.",
      "seguranca",
      REGRA_EPI_POEIRA.texto,
    ),
    passo(
      passos.length + 1,
      "acabamento",
      "Aplicar o acabamento",
      "Aplique o acabamento escolhido seguindo a instrução da embalagem do produto.",
      "acabamento",
      "O acabamento secou por completo antes de colocar qualquer objeto na estante.",
      "acabamento",
      "Qual produto usar e em que ordem ainda depende de validação (P-16).",
    ),
    passo(
      passos.length + 1,
      "checagem-final",
      "Checagem final",
      "Empurre a estante de leve em cada lado para confirmar que nada se move.",
      "checagem-final",
      "Nada se moveu; se algo não encaixou, use o botão \"algo não encaixou\" e pare a montagem.",
      "seguranca",
    ),
  );

  return passos.map((item, indice) => ({ ...item, numero: indice + 1 }));
}
