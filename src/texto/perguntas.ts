/**
 * O texto da tela de perguntas frequentes — o que a **página** escreve.
 *
 * Quatro entradas, tiradas das 143 linhas de `src/app/perguntas/page.tsx`.
 *
 * ## O conteúdo não está aqui, e é a maior parte
 *
 * As perguntas, as respostas e os termos do método moram em
 * `src/lib/perguntas.ts`, e continuam lá. Não é descuido: eles saem **em dois
 * lugares** — nesta tela e no JSON-LD de `FAQPage` que o metadado publica
 * para os buscadores —, e por isso ficaram fora do componente desde antes
 * desta issue. É o mesmo caso de `TITULO_DA_HOME`, e a decisão sobre os dois
 * é da #151.
 *
 * O que sobrou para cá é a moldura da página: a frase de abertura e os
 * títulos das duas seções. Ou seja, as quatro frases que a tela escreve
 * sozinha.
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
} as const;

/** O acessador. É a única linha desta seção que a #128 vai mexer. */
export function textoDasPerguntas() {
  return PERGUNTAS;
}
