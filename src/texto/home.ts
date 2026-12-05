/**
 * O texto de `src/app/[locale]/page.tsx`, a home.
 *
 * Quarenta e três entradas, seis delas montadas, tiradas das 372 linhas de
 * `src/app/[locale]/page.tsx`.
 *
 * É a última rota do site a entrar na camada de texto, e a primeira que não é
 * tela de dados: quase tudo aqui é prosa de captação, escrita para convencer,
 * e não rótulo de número.
 *
 * ## O que esta seção não cobre
 *
 * **Três componentes**, que trazem texto próprio e não recebem literal nenhum
 * da página: `Telegram` (o bloco de conversão inteiro, que é o maior pedaço de
 * texto desta tela), `CarrosselProfundidade` (o contador "01 / 05") e
 * `animacoes` (`TextoQueCai`, `Revelar`, `EntradaSequencial`, que só embrulham).
 *
 * ## Rótulo que também é valor, outra vez — resolvido na #128
 *
 * A prévia do Painel desenha uma barra de endereço falsa com o caminho do
 * Painel escrito dentro. O mesmo caminho é o `href` do botão "Ver os
 * resultados", vinte linhas acima. Um é texto na tela, o outro é destino — e
 * enquanto os dois eram literais, renomear a rota mexia nos dois, mas só o
 * `href` dava erro se ficasse para trás: ele quebra o link, a barra falsa
 * continua mentindo calada.
 *
 * Desde a #128 os dois saem de `caminho("painel")`, e divergir deixou de ser
 * possível. O texto continua aqui porque é texto, e `home.test.ts` prende o
 * valor datilografado para ele continuar afirmado em algum lugar.
 *
 * ## O plural que **não** pode usar a `contagem`
 *
 * A faixa de números escreve "5 dias com aposta" — mas o número e a palavra
 * moram em elementos diferentes: o número vai num `<span>` com fonte mono e
 * peso forte, e a palavra é nó de texto irmão. `contagem` de `forma.ts`
 * devolveria os dois juntos numa string só, e o número perderia a fonte e o
 * peso. É a mesma palavra, o mesmo plural, e a função certa é outra: aqui só o
 * substantivo é texto, e ele escolhe o plural sozinho.
 *
 * Vale para `numeros.dias` e para `numeros.apostas` — e a segunda só entrou na
 * #180, porque esta nota dizia "para mais nada nesta tela" e estava errada: a
 * faixa tem **dois** pares número-palavra medidos, com a mesma estrutura, e só
 * um deles escolhia o plural. "1 apostas registradas" errava duas palavras de
 * uma vez, porque o participio concorda junto do substantivo — e é por isso que
 * a `contagem` não serviria aqui nem se o número estivesse na mesma string.
 *
 * ## O ramo que ninguém vê
 *
 * A prévia do Painel tem duas saídas: com números da planilha, e sem. O "sem"
 * escreve "—", "histórico completo", "sobre apostas finalizadas" e "lucro sobre
 * o total apostado", e só aparece quando a leitura da planilha falha —
 * `carregarResumo` devolve `null` e a home deixa de afirmar número nenhum.
 *
 * No modo demonstração a planilha nunca falha, então a suíte de tela **não
 * alcança esse ramo**. As quatro entradas estão travadas no teste de unidade, e
 * é lá que elas vão ficar vermelhas.
 *
 * ## Três repetições que ficam
 *
 * "Taxa de Acerto" já está em `painel.ts` e em `apostas.ts`, e "odd média" nos
 * dois últimos: a prévia desta tela é um retrato do Painel, então repete os
 * rótulos dele de propósito. Ficam separadas porque são telas diferentes com
 * ciclos diferentes — mudar o Painel não deve mexer na vitrine sem alguém
 * decidir isso.
 */

import { caminho } from "@/lib/caminhos";

const HOME = {
  /**
   * O título do hero, em duas partes.
   *
   * Era `TITULO_DA_HOME`, em `src/lib/constants.ts`, e veio para cá na #151.
   * Ficava fora do componente porque sai em **dois lugares** — o `<h1>` desta
   * tela e a imagem de preview de link (`src/app/opengraph-image.tsx`) —, e
   * esse continua sendo o motivo de ser entrada de dicionário e não literal no
   * JSX. Traduzir um lado e esquecer o outro faria o cartão do WhatsApp
   * discordar da página que ele abre.
   *
   * ## As duas partes não podem virar uma
   *
   * Têm papéis diferentes na tela: a segunda cai depois na animação, sai em
   * itálico e leva a cor de destaque.
   *
   * E têm papéis diferentes na imagem, que é o lado perigoso. O gerador pede
   * ao Google Fonts **só os caracteres que vai desenhar**, e faz uma chamada
   * por face: a romana recebe `"GeogeTips" + primeira`, a itálica recebe
   * `segunda`. Juntar as duas numa string daria à romana glifos que ela não
   * desenha e tiraria da itálica a conta própria dela.
   *
   * ## Quem traduzir mexe nas duas, e o acento entra na conta sozinho
   *
   * O recorte sai destas entradas, então uma letra nova num idioma novo já
   * chega à fonte sem ninguém ajustar nada — o "á" de "matemática" existe hoje
   * só por causa desta entrada, e só na face itálica. O que **não** pode é a
   * imagem passar a ler uma das partes e não a outra: aí o glifo some do PNG,
   * sem erro e sem teste vermelho. `home.test.ts` trava as duas, e a #151
   * mediu o PNG byte a byte.
   */
  hero: {
    primeira: "Suas apostas merecem",
    segunda: "matemática de verdade.",
  },

  /** O selo acima do título, com os quatro assuntos separados por ponto médio. */
  selo: "Análise · Dados · Apostas · Resultados",

  /** O parágrafo que explica o site numa frase. */
  chamada:
    "O GeogeTips transforma dados brutos em decisões inteligentes. Registre, " +
    "acompanhe e analise cada aposta com a clareza de quem usa números — não achismo.",

  /** O segundo botão do hero. O primeiro é o do Telegram, e é do componente. */
  verResultados: "Ver os resultados",

  /** A linha miúda embaixo dos botões. */
  promessa: "Entrada gratuita pelo Telegram · resultados abertos na planilha pública",

  /**
   * A faixa de cinco números, que só aparece quando há dado real.
   *
   * Em cada par, o número vai num elemento próprio e aqui fica só a palavra ao
   * lado dele — ver o topo do arquivo sobre `dias`.
   */
  numeros: {
    apostas: (d: { quantas: number; desde: string }) =>
      d.quantas === 1
        ? `aposta registrada desde ${d.desde}`
        : `apostas registradas desde ${d.desde}`,
    /** Sem período legível, a frase encurta em vez de inventar uma data. */
    apostasSemPeriodo: (quantas: number) =>
      quantas === 1 ? "aposta registrada" : "apostas registradas",
    dias: (dias: number) => (dias === 1 ? "dia com aposta" : "dias com aposta"),
    acerto: "taxa de acerto",
    roi: "de ROI",
    /** O único "número" desta faixa que não é medido: é promessa, não medida. */
    bot: "24/7",
    botRotulo: "bot automático",
  },

  /**
   * A prévia do Painel: uma janela falsa com três cartões.
   *
   * Cada cartão tem duas saídas — com dado da planilha e sem. As quatro do
   * "sem" não aparecem na suíte de tela; ver o topo do arquivo.
   */
  previa: {
    /**
     * O que a barra de endereço falsa escreve.
     *
     * Sai de `caminhos.ts`, e não de uma literal: é o mesmo endereço do
     * botão "Ver os resultados" ao lado, e antes da #128 um podia mudar
     * sem o outro — o href daria erro, o texto na tela passaria a mentir
     * em silêncio. Ver também o topo do arquivo.
     */
    endereco: caminho("painel"),

    lucro: {
      titulo: "Lucro Acumulado",
      unidades: (unidades: string) => `${unidades}u acumuladas`,
      semDado: "histórico completo",
    },
    acerto: {
      titulo: "Taxa de Acerto",
      placar: (d: { greens: string; reds: string }) =>
        `${d.greens} green · ${d.reds} red`,
      semDado: "sobre apostas finalizadas",
    },
    roi: {
      titulo: "ROI",
      oddMedia: (odd: string) => `odd média ${odd}`,
      semDado: "lucro sobre o total apostado",
    },

    /** Sem planilha não há número: o traço, como no Painel e no Histórico. */
    semValor: "—",
  },

  funcionalidades: {
    selo: "Funcionalidades",

    /**
     * O título em duas linhas, com `<br>` entre elas.
     *
     * Duas entradas, e não uma frase com marcação dentro: a quebra é decisão de
     * desenho, e cada idioma precisa poder decidi-la de novo — a frase pode ter
     * outro comprimento e querer quebrar noutro ponto, ou não quebrar. Quem
     * traduzir mexe nas duas e escolhe onde parte.
     */
    titulo: ["Tudo que você precisa,", "nada que não precisa."],

    /**
     * Os cinco cartões. A ordem, o ícone e a cor ficam na página: são desenho.
     * Aqui mora só o que se lê.
     */
    registro: {
      titulo: "Registro automático",
      texto:
        "Cada entrada enviada no canal vira uma linha na planilha automaticamente, " +
        "com partida, mercado, odd e valor. Sem digitação manual e sem esquecer nenhuma.",
    },
    planilha: {
      titulo: "Planilha Sincronizada",
      texto:
        "A planilha no Google Sheets continua viva e é a fonte de tudo que aparece " +
        "aqui — aberta para conferência linha a linha.",
    },
    adms: {
      titulo: "Análise por Adm",
      texto:
        "Descubra quem realmente coloca dinheiro no seu bolso e quem dá prejuízo, " +
        "com acerto, volume e ROI de cada um.",
    },
    banca: {
      titulo: "Gestão de Banca",
      /**
       * Sem citar moeda: os valores do site são em unidade, e o cartão fala do
       * público que lê de qualquer país. Quem quiser dinheiro troca no quadro
       * do Painel e diz quanto vale 1u para ele.
       */
      texto:
        "Controle por unidades, como as tips saem no canal, com travas de " +
        "segurança e limites máximos. Quem preferir dinheiro diz quanto vale 1u " +
        "e vê o histórico inteiro na própria banca.",
    },
    estatisticas: {
      titulo: "Estatísticas Completas",
      texto:
        "Lucro por esporte, casa, odds médias e ROI real — mês a mês, incluindo os " +
        "meses negativos.",
    },
  },

  passos: {
    selo: "Como Funciona",
    titulo: "Três passos. Sem complicação.",

    /** Os três, na ordem em que a página os numera. O numeral é desenho. */
    entrada: {
      titulo: "A entrada chega",
      texto: "O adm envia a aposta no canal do Telegram, com a casa, o mercado e a odd.",
    },
    registro: {
      titulo: "Entra na planilha",
      texto:
        "Toda entrada é registrada na hora — green, red ou anulada. Nada fica de fora.",
    },
    conferencia: {
      titulo: "Você confere",
      texto:
        "Os números deste site saem dessa planilha, que fica aberta para consulta a " +
        "qualquer momento.",
    },

    link: "Outras dúvidas frequentes",
  },

  /**
   * O contador do carrossel: "01 / 05".
   *
   * Uma entrada, e é a única coisa que `CarrosselProfundidade` escreve — as
   * 275 linhas dele são rolagem, desfoque e escala. O componente é só desta
   * tela, então entra aqui.
   *
   * Recebe os dois números **já com o zero à esquerda**: a casa decimal é
   * desenho, e quem a escolheu foi o componente. Daqui sai a barra e os
   * espaços ao redor dela, que é o que muda de um idioma para outro — há
   * quem escreva "01 de 05".
   */
  carrossel: {
    contador: (d: { atual: string; total: string }) => `${d.atual} / ${d.total}`,
  },
} as const;

/** O acessador. É a única linha desta seção que a #128 vai mexer. */
export function textoDaHome() {
  return HOME;
}
