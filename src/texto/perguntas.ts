import type { IdDaAcao, IdDoTermo } from "@/lib/perguntas";

/**
 * O texto da tela de perguntas frequentes.
 *
 * Quatro entradas vieram das 143 linhas de `src/app/perguntas/page.tsx`, e mais
 * **onze** vieram de `src/lib/perguntas.ts` na #151: os seis nomes curtos do
 * método e os cinco rótulos dos links de resposta.
 *
 * ## O conteúdo não está aqui, e é a maior parte
 *
 * As **perguntas** e as **respostas** moram em `src/lib/perguntas.ts`, e
 * continuam lá. Não é descuido: elas saem **em dois lugares** — nesta tela e no
 * JSON-LD de `FAQPage` que o metadado publica para os buscadores —, e por isso
 * ficaram fora do componente desde antes desta issue. São o PR 7b da #151, o
 * mais caro do lote, e carregam quatro literais travados por teste e duas regex
 * de conformidade que têm de ser reescritas junto.
 *
 * Os **nomes curtos do método** e os **rótulos dos links** vieram para cá: têm
 * um consumidor só, a tela, e por isso eram as onze strings mais fáceis
 * daquele arquivo.
 *
 * O resto é a moldura da página: a frase de abertura e os títulos das duas
 * seções.
 *
 * O `<h1>` também não está aqui — é de `rotas.ts`, como o das outras telas,
 * porque o mesmo texto vai ao metadado do título.
 */

const PERGUNTAS = {
  /** A frase sob o título, que promete de onde vêm as respostas. */
  descricao:
    "Como cada número do site é calculado, e o que costumam perguntar antes de " +
    "entrar no grupo. Tudo sai da planilha pública, que continua aberta para " +
    "conferência.",

  /** A primeira seção: os termos do método, em cartões. */
  metodo: {
    titulo: "Como os números são calculados",
    descricao:
      "As mesmas contas que a planilha faz, para os números baterem linha a linha.",
  },

  /** A segunda seção: as perguntas em sanfona. */
  grupo: {
    titulo: "Sobre o grupo",
  },

  /**
   * O nome curto de cada termo do método, no `<dt>` do cartão.
   *
   * Indexado pelo `id`, que é a âncora da página — `/perguntas#roi` sai de
   * `painel/page.tsx`. A chave **não** se traduz; o nome, sim.
   *
   * "ROI" fica em caixa alta porque é sigla, e as outras cinco são capitalizadas
   * só na primeira: é o que a tela escrevia, e o `<dt>` não tem
   * `text-transform` nenhum. "Taxa de acerto" está também em `painel.ts` e em
   * `estatisticas.ts`, com outra caixa ("Taxa de Acerto"), e as duas ficam
   * separadas pelo mesmo motivo que o resto do dicionário registra: telas
   * diferentes, ciclos diferentes.
   */
  termos: {
    lucro: "Lucro",
    unidade: "Unidade",
    roi: "ROI",
    "taxa-de-acerto": "Taxa de acerto",
    "maior-queda": "Maior queda",
    "void-e-pendente": "Void e pendente",
  } as const satisfies Record<IdDoTermo, string>,

  /**
   * O rótulo de cada link que uma resposta oferece.
   *
   * O `href` continua em `lib/perguntas.ts`: é destino, não palavra. O que vem
   * para cá é só o que a pessoa lê.
   *
   * ## `ajuda` é um par, e os dois lados mudam juntos
   *
   * "Jogadores Anônimos" é o nome de uma organização **brasileira**, e o
   * destino é `jogadoresanonimos.com.br`. Traduzir o rótulo para "Gamblers
   * Anonymous" sem trocar o destino manda quem está pedindo ajuda para um site
   * noutro idioma — e nada no código reclamaria.
   *
   * É o contrário dos 99 nomes de casa, que `selos.ts` deixou fora do
   * dicionário por serem marca: este **precisa** mudar com o idioma, porque o
   * que ele nomeia é um serviço local. O que não pode é mudar sozinho. O teste
   * ao lado trava o par, para a mudança passar por quem decide os dois.
   */
  acoes: {
    planilha: "Abrir a planilha pública",
    feed: "Ir para o feed de Apostas",
    adms: "Ver os adms",
    telegram: "Abrir o canal no Telegram",
    ajuda: "Jogadores Anônimos",
  } as const satisfies Record<IdDaAcao, string>,
} as const;

/** O acessador. É a única linha desta seção que a #128 vai mexer. */
export function textoDasPerguntas() {
  return PERGUNTAS;
}
