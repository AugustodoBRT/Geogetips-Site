import type { Trecho } from "./forma";

/**
 * O texto da moldura: o menu, o rodapé e o atalho de pular para o conteúdo.
 *
 * É o que aparece em **toda** tela, e por isso vive longe de todas elas.
 *
 * ## Por que os nomes curtos não estão em `rotas.ts`
 *
 * Parecem o mesmo assunto, e não são. `rotas.ts` guarda como **a página se
 * chama** — o título que vai no metadado e no `<h1>`. Aqui estão os nomes que
 * **a moldura usa** para listar destinos, que é outra coisa: nem toda rota tem
 * um (a calculadora fica fora do menu de propósito), e uma delas tem dois.
 *
 * Juntar os dois num registro só forçaria campos opcionais em todas as
 * entradas para acomodar duas exceções. A moldura tem a sua lista.
 */

const MOLDURA = {
  /** O nome curto de cada destino — o que cabe num menu. */
  rotas: {
    home: "Início",
    painel: "Painel",
    apostas: "Apostas",
    historico: "Histórico",
    adms: "Adms",
    estatisticas: "Estatísticas",
    /**
     * Era a única rota com **dois** nomes curtos: "FAQ" no menu e "Perguntas
     * frequentes" no rodapé e nos atalhos do 404. Decisão de 24/11/2026: fica
     * um só, e é "FAQ".
     *
     * O **título** da página não muda — o `<h1>` e o metadado continuam
     * "Perguntas frequentes", em `rotas.ts`. O que ficou com um nome só é o
     * atalho: o que a moldura escreve quando lista destinos.
     */
    perguntas: "FAQ",
  },

  /** O que o leitor de tela ouve da navegação, e o e2e cobra pelo papel. */
  navegacao: {
    principal: "Navegação principal",
    menu: "Menu",
    abrir: "Abrir menu",
    fechar: "Fechar menu",
  },

  /** O primeiro link da página, que só aparece com o foco. */
  pularParaConteudo: "Pular para o conteúdo",

  /**
   * O botão de tema, que fica no cabeçalho de toda tela.
   *
   * O rótulo **não** muda com o tema: é botão de duas posições, e quem diz em
   * qual ele está é o `aria-pressed`. Um rótulo que alternasse entre "Tema
   * escuro" e "Tema claro" faria o leitor de tela anunciar a posição duas
   * vezes, e com palavras que se contradizem — "Tema claro, pressionado".
   */
  tema: {
    rotulo: "Tema escuro",
    titulo: "Alternar entre tema claro e escuro",
  },

  /**
   * O link da planilha, que acompanha os números em sete telas.
   *
   * Mora aqui, e não na seção de cada tela, por aparecer em todas elas menos
   * uma — inclusive na tela de erro, que é onde ele mais importa: é a frase
   * que diz que os números sobrevivem ao defeito do site.
   *
   * Não se confunde com "Conferir a planilha", do bloco do Telegram, nem com
   * "Planilha pública", do rodapé. Três frases, três lugares, três tamanhos
   * de promessa — e a de perguntas tem uma quarta. Quem uniformizar decide
   * pelas quatro de uma vez.
   */
  planilha: "Conferir linha a linha na planilha",

  /**
   * O rodapé, que é quase todo aviso legal.
   *
   * Oito entradas. É o texto mais regulado do site: site público de apostas no
   * Brasil precisa dizer a idade mínima, o risco e para onde ligar — e por isso
   * é também o que menos liberdade dá a quem traduzir. A frase sobre o que o
   * GeogeTips **não** é ("não somos casa de apostas, não intermediamos
   * apostas") é a que separa este site dos que a lei regula de outro jeito.
   *
   * Os nomes dos destinos não estão aqui: são os de `rotas`, logo acima, que o
   * menu também usa.
   *
   * O arroba do Telegram e o do X continuam no componente, com os endereços:
   * são identificadores de conta, não frases — a mesma razão que deixou o
   * arroba do rodapé do bloco do Telegram dentro da frase dele.
   */
  rodape: {
    /** O nome da lista de destinos do rodapé, para distingui-la do menu. */
    aria: "Rodapé",

    /** O terceiro link do alto: nem o do Telegram nem o do X. */
    planilha: "Planilha pública",

    /** O disco vermelho, que é texto e não desenho. */
    selo18: "18+",

    /**
     * O aviso de idade e risco, com a proibição destacada.
     *
     * Um destaque só, e por isso sem papel.
     */
    responsavel: (): Trecho[] => [
      { forte: "Proibido para menores de 18 anos." },
      " Apostas envolvem risco de perda financeira. Aposte apenas o que você pode " +
        "perder e nunca para recuperar prejuízos.",
    ],

    /** O que o site **não** é. A frase que define o enquadramento legal. */
    naoSomos:
      "O GeogeTips é uma ferramenta de registro e análise de resultados. Não somos " +
      "casa de apostas, não intermediamos apostas e não garantimos retorno. " +
      "Desempenho passado não indica resultado futuro.",

    /**
     * Para onde ligar, com o nome da entidade no meio da frase.
     *
     * Vem inteira, e não partida em "antes do link" e "depois do link": o
     * trecho marcado é o que vira link, e a tela resolve o endereço. Partir
     * aqui travaria a ordem — noutro idioma o telefone pode vir antes do nome
     * —, que é o motivo de `Trecho` existir.
     */
    ajuda: (): Trecho[] => [
      "Se o jogo deixou de ser diversão, procure ajuda: ",
      { forte: "Jogadores Anônimos" },
      " · CVV 188.",
    ],

    /** A última linha da página. */
    assinatura: "GeogeTips — matemática para ganhar. Feito com dados, não achismo.",
  },
} as const;

/** O acessador. É a única linha desta seção que a #128 vai mexer. */
export function textoDaMoldura() {
  return MOLDURA;
}
