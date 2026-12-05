import type {
  IdDaAcao,
  IdDoFaq,
  IdDoTermo,
  TextoDaPergunta,
  ValoresDaUnidade,
} from "@/lib/perguntas";

/**
 * O texto da tela de perguntas frequentes.
 *
 * Quatro entradas vieram das 143 linhas de `src/app/[locale]/faq/page.tsx`, e
 * **cinquenta e cinco** vieram de `src/lib/perguntas.ts` na #151: as onze do PR
 * 7a — os seis nomes curtos do método e os cinco rótulos de link — e as
 * **quarenta e quatro** do 7b, que são as dezessete perguntas e as vinte e sete
 * respostas.
 *
 * ## O conteúdo sai em dois lugares, e por isso tem forma própria
 *
 * Cada pergunta do FAQ aparece na tela **e** no JSON-LD de `FAQPage` que o
 * Google lê. Era por isso que ela morava na biblioteca desde o #66, longe do
 * componente. Agora mora aqui, e as duas saídas leem este mapa: a tela indexa
 * por `id`, e `dadosEstruturados` recebe o mapa inteiro.
 *
 * O que ficou em `src/lib/perguntas.ts` é o catálogo: quais perguntas existem,
 * em que ordem, qual âncora cada uma tem, para onde o link aponta, e as contas
 * da unidade. Nada disso é palavra.
 *
 * A `pergunta` dos seis termos do método **não chega à tela**: o cartão escreve
 * o nome curto no `<dt>`, e a pergunta inteira existe para o `name` do JSON-LD.
 * Ela está aqui porque é texto, e o que fazer com ela em outro idioma — se o
 * rich result vai ao ar traduzido — é decisão de produto, não de código.
 *
 * O `<h1>` não está aqui — é de `rotas.ts`, como o das outras telas, porque o
 * mesmo texto vai ao metadado do título.
 */

/**
 * As dezessete perguntas e as vinte e sete respostas, indexadas pela âncora.
 *
 * É função, e não objeto, por causa de duas respostas: a da unidade e a das
 * travas escrevem valores em reais. Os números vêm prontos de
 * `valoresDaUnidade()`, que é aritmética e fica na biblioteca; aqui só se monta
 * a frase, como `intervaloEmPalavras` faz com um `Intervalo`.
 *
 * Sendo função, todas as dezessete entradas têm a mesma forma — nenhuma é
 * "objeto às vezes, função às vezes" —, e o `satisfies` cobra o mapa inteiro
 * contra o catálogo de verdade: pergunta sem texto não compila, texto sem
 * pergunta também não.
 *
 * As respostas são texto puro, sem marcação, por causa do JSON-LD. Quando uma
 * precisa de link, ele vai no `acao` do catálogo, e a tela o desenha depois do
 * texto.
 *
 * **Três respostas citam texto que mora em outro dicionário**, entre aspas
 * curvas, e o teste ao lado prende cada par:
 *
 * - `unidade` e `banca` citam o quadro "Como você quer ver os valores?", que
 *   é `unidade.titulo` de `controles.ts`;
 * - `atualizacao` cita o selo "Atualizado", que é `selo.rotulo` de `painel.ts`;
 * - `como-entrar` cita o canal `@vemproGeogeTips`, que é o fim de
 *   `TELEGRAM_URL`, em `constants.ts`.
 *
 * Não se montam a partir da outra entrada de propósito: são citações dentro de
 * prosa, e a gramática em volta muda com o idioma. O que não pode é um lado
 * mudar sozinho — então o teste fica vermelho quando isso acontece.
 */
function conteudo(valores: ValoresDaUnidade) {
  return {
    // --- os seis termos do método ---
    lucro: {
      pergunta: "Como o lucro é calculado?",
      resposta: [
        "O lucro de cada aposta vem da própria planilha. Numa green, é o valor apostado vezes a odd, menos o valor apostado. Numa red, é o valor apostado, negativo. Void e pendente valem zero.",
        "O lucro de um período é a soma do lucro de todas as apostas dele.",
      ],
    },
    unidade: {
      pergunta: "Quanto vale uma unidade?",
      resposta: [
        `Uma unidade (1u) vale ${valores.uma}, então o valor em reais é o número de unidades multiplicado por ${valores.fator}: uma aposta de ${valores.aposta.unidades}u é de ${valores.aposta.reais}, e um lucro de ${valores.lucro.unidades}u é de ${valores.lucro.reais}.`,
        "Os valores aparecem em unidades, como as tips são publicadas no canal. No quadro “Como você quer ver os valores?”, no Painel e em Apostas, dá para trocar para dinheiro e dizer quanto vale 1 unidade para você: com a unidade em R$ 20, uma aposta de 1u aparece como R$ 20, e o lucro dela acompanha.",
      ],
    },
    roi: {
      pergunta: "Como o ROI é calculado?",
      resposta: [
        "ROI é o lucro dividido pelo total apostado. É a medida que diz quanto cada real apostado rendeu, e é a que serve para comparar períodos, adms e grupos.",
        "O total apostado inclui as apostas anuladas e as pendentes, do mesmo jeito que a planilha calcula. Por isso, enquanto há pendentes, o ROI fica um pouco mais perto de zero do que vai ficar quando elas se resolverem.",
      ],
    },
    "taxa-de-acerto": {
      pergunta: "Como a taxa de acerto é calculada?",
      resposta: [
        "É o número de greens dividido pelo número de apostas decididas, ou seja, greens mais reds. Voids e pendentes ficam de fora.",
        "Sozinha, ela não diz se um grupo ganha dinheiro. Acertar 35% em odds perto de 4 rende mais do que acertar 60% em odds perto de 1,5. Quem diz isso é o ROI.",
      ],
    },
    "maior-queda": {
      pergunta: "O que é a maior queda?",
      resposta: [
        "É a maior distância entre um ponto alto da curva de lucro acumulado, fechada dia a dia, e o ponto mais baixo que veio depois dele.",
        "Responde quanto a banca chegou a devolver antes de voltar a subir. Lucro e ROI dizem aonde o grupo chegou; a maior queda diz quanto se sofreu no caminho.",
      ],
    },
    "void-e-pendente": {
      pergunta: "O que são apostas void e pendentes?",
      resposta: [
        "Void é a aposta anulada pela casa, por jogo cancelado ou mercado invalidado. O valor volta, o lucro é zero e ela não conta nem como acerto nem como erro.",
        "Pendente é a aposta que ainda espera o resultado. Apostas de longo prazo, como campeão de campeonato, ficam pendentes até o evento acontecer e aparecem no fim do feed.",
      ],
    },

    // --- as onze perguntas gerais ---
    "de-onde-vem": {
      pergunta: "De onde vêm os números?",
      resposta: [
        "De uma planilha pública no Google Sheets, que qualquer pessoa pode abrir. Cada aposta enviada no canal é registrada nela automaticamente por um bot, com partida, mercado, casa, odd e valor.",
        "O site lê essa planilha e faz as contas. Nenhum número é digitado à mão aqui.",
      ],
    },
    atualizacao: {
      pergunta: "Com que frequência o site atualiza?",
      resposta: [
        "As telas releem a planilha sozinhas a cada minuto enquanto estão abertas. Um resultado lançado na planilha costuma aparecer no site em um ou dois minutos.",
        "O selo “Atualizado”, no Painel, diz há quanto tempo foi a última leitura.",
      ],
    },
    conferir: {
      pergunta: "Dá para conferir aposta por aposta?",
      resposta: [
        "Sim. Toda tela de números tem o link para a planilha original, e o feed de Apostas tem busca e filtros por dia, adm, casa, esporte, resultado e faixa de odd.",
      ],
    },
    adm: {
      pergunta: "O que é um adm?",
      resposta: [
        "É quem envia as entradas no canal. Cada aposta registra o adm que a enviou, e a tela Adms mostra o resultado de cada um separadamente, por casa e por esporte.",
      ],
    },
    travas: {
      pergunta: "O que são as travas de segurança?",
      resposta: [
        `O bot lê o limite informado em cada entrada e sinaliza quando a casa aceita menos do que a unidade recomendada (base 1u = ${valores.uma}).`,
      ],
    },
    "como-entrar": {
      pergunta: "Como eu entro no grupo?",
      resposta: [
        "Pelo Telegram: é só abrir o canal @vemproGeogeTips e entrar. Não existe cadastro no site.",
      ],
    },
    pago: {
      pergunta: "O grupo é pago?",
      resposta: [
        "Hoje a entrada é pelo canal gratuito no Telegram. Um canal pago está em preparação e, quando abrir, vai ser anunciado no canal e aqui no site.",
      ],
    },
    banca: {
      pergunta: "Preciso de muita banca para acompanhar?",
      resposta: [
        "Não existe valor mínimo. O quadro “Como você quer ver os valores?” mostra o histórico inteiro na escala da sua banca.",
        "O que importa é a unidade ser uma parte pequena da banca, para ela aguentar as fases ruins. A maior queda, no gráfico do Painel, mostra o tamanho das fases ruins que já aconteceram.",
      ],
    },
    garantia: {
      pergunta: "Resultado passado garante lucro no futuro?",
      resposta: [
        "Não. O histórico mostra o que aconteceu, com os meses negativos incluídos, mas não promete o que vai acontecer. Apostas envolvem risco de perda financeira.",
        "Aposte apenas o que você pode perder e nunca para recuperar prejuízo.",
      ],
    },
    "casa-de-apostas": {
      pergunta: "O GeogeTips é uma casa de apostas?",
      resposta: [
        "Não. O GeogeTips registra e analisa as entradas enviadas no canal. Não somos casa de apostas, não intermediamos apostas e não garantimos retorno.",
      ],
    },
    ajuda: {
      pergunta: "E se o jogo deixar de ser diversão?",
      resposta: [
        "Procure ajuda. O Jogadores Anônimos tem grupos de apoio gratuitos, e o CVV atende pelo telefone 188, a qualquer hora. Apostas são proibidas para menores de 18 anos.",
      ],
    },
  } as const satisfies Record<IdDoFaq, TextoDaPergunta>;
}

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

  conteudo,
} as const;

/** O acessador. É a única linha desta seção que a #128 vai mexer. */
export function textoDasPerguntas() {
  return PERGUNTAS;
}
