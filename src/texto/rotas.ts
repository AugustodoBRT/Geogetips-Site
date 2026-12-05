/**
 * O nome de cada rota: o título que vai no metadado e o que vai no `<h1>`.
 *
 * Mora aqui, e não na tela, pelo mesmo motivo que o texto do FAQ mora em
 * `src/lib/perguntas.ts`: **sai em dois lugares**. Cada rota escrevia o próprio
 * título duas vezes — uma no `metadata` do seu `layout.tsx` e outra no `<h1>`
 * da página — e nada ligava as duas. É o mesmo defeito que criou o título do
 * hero da home (hoje `hero`, em `home.ts`; era `TITULO_DA_HOME`, em
 * `src/lib/constants.ts`, até a #151), multiplicado por sete.
 *
 * ## O que entra aqui, e o que não entra
 *
 * Este é o primeiro pedaço da camada de texto da #127, e a fronteira dela é:
 * **aqui entra só o que a pessoa lê.**
 *
 * O **caminho** da rota não entra. Ele é identificador — viaja no endereço, no
 * sitemap e no canonical —, e quem decide o que fazer com ele é a #128. Separar
 * as duas coisas é a regra que o resto desta issue segue, e começa aqui.
 *
 * Os **nomes curtos** — os do menu, os do rodapé e os dos atalhos do 404 —
 * moram em `moldura.ts`, e são outra coisa: a rota de perguntas aparece como
 * "FAQ" na moldura e como "Frequently Asked Questions" aqui, que é o título
 * inteiro. O docblock de `MOLDURA.rotas` explica por que as duas listas são
 * separadas.
 *
 * ## Os títulos são os da tabela do glossário
 *
 * Os oito vieram da #218, e são exatamente os oito da tabela "As telas" de
 * `src/texto/GLOSSARIO.md` — a home inclusive, que tem rota sob `/en` como as
 * outras, com slug vazio. Título de metadado e `<h1>` saem desta entrada, e o
 * slug em inglês mora em `caminhos.ts`, do outro lado da fronteira.
 *
 * Em `estatisticas` o `<h1>` escrevia `&amp;` e o metadado escrevia `&`. Não era
 * divergência de saída: o JSX resolve a entidade em tempo de compilação, então
 * os dois sempre renderizaram o mesmo `&`. A divergência era de código-fonte, e
 * sumiu na #127 — o `&` de "Stats & Patterns" continua sendo um só.
 */

const ROTAS = {
  home: {
    titulo: "GeogeTips — Maths that wins",
    descricao:
      "An open record of sports bets: every one on the spreadsheet, with ROI, " +
      "win rate and bankroll over time. Free group on Telegram.",
  },
  painel: {
    titulo: "Performance Dashboard",
    descricao:
      "Profit, ROI, win rate and bankroll over time for GeogeTips, all calculated from the public spreadsheet of bets.",
  },
  apostas: {
    titulo: "Bet Feed",
    descricao:
      "Every GeogeTips bet in chronological order, with odd, bookmaker, stake and result. Filter by date, sport, bookmaker and odd range.",
  },
  historico: {
    titulo: "Month-by-Month History",
    descricao:
      "Result, ROI and win rate for every GeogeTips month side by side, including the negative ones.",
  },
  adms: {
    titulo: "Tipster Performance",
    descricao: "Win rate, volume, ROI and profit in units for every GeogeTips tipster.",
  },
  estatisticas: {
    titulo: "Stats & Patterns",
    descricao:
      "Result distribution, average odds and profit by sport and by bookmaker on GeogeTips.",
  },
  perguntas: {
    titulo: "Frequently Asked Questions",
    descricao:
      "How GeogeTips profit, ROI, win rate and max drawdown are calculated, and what people ask before joining the group.",
  },
  calculadora: {
    titulo: "Expected Value Calculator",
    descricao:
      "Fair odds, hold, surebet and multiples: find out whether an odd pays more than the real probability justifies, and how much to stake on it by the Kelly criterion.",
  },
} as const;

/**
 * O acessador.
 *
 * Existe para ser **a única linha desta seção que a #128 vai mexer**: quando
 * houver um segundo idioma, é aqui que ele é escolhido, e nenhuma das dez telas
 * que consomem isto muda. Uma constante importada direto não daria essa
 * fronteira — daria um idioma por processo, e cinco das sete rotas de página
 * são componentes de cliente, que não enxergam a requisição.
 */
export function textoDasRotas() {
  return ROTAS;
}
