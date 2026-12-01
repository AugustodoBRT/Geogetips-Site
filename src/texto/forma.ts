import type { Aba } from "@/lib/constants";
import type { Intervalo } from "@/lib/date";
import { formatarInteiro } from "@/lib/format";

/**
 * Os primitivos da camada de texto (#127).
 *
 * Aqui mora o que mais de uma seção do dicionário precisa, e **só** depois de
 * haver mais de uma: o `knip` reclama de export sem consumidor, e essa regra
 * está certa — ela proíbe inventar estrutura antes de existir quem a use.
 *
 * `contagem` nasceu no Histórico, o `Trecho` em Adms, e o `Periodo` subiu para
 * cá quando a segunda tela precisou do mesmo tipo. `mesEAno` e
 * `intervaloEmPalavras` chegaram na #151, pela mesma regra: duas telas
 * precisavam das mesmas palavras, que até então estavam em `src/lib`.
 */

/**
 * Contagem com a palavra no número certo: `(1, "mês", "meses")` → "1 mês".
 *
 * ## Por que a regra é `n === 1`, e não `Intl.PluralRules`
 *
 * Porque a biblioteca mudaria a tela. Conferido:
 *
 * ```
 * new Intl.PluralRules("pt-BR").select(0)  →  "one"
 * new Intl.PluralRules("pt-PT").select(0)  →  "other"
 * new Intl.PluralRules("en-US").select(0)  →  "other"
 * ```
 *
 * Pela regra do CLDR, **zero é singular em português do Brasil** — então um
 * dicionário movido a `Intl` escreveria "0 aposta" onde este site escreve
 * "0 apostas". Esta função congela a semântica de hoje de propósito, e a troca
 * é decisão da #128, com saída visível mudando no caso zero.
 *
 * ## O teto que isto tem
 *
 * Duas formas. Português e inglês têm duas, então a #128 cabe. Russo ou árabe
 * exigiriam trocar a assinatura — e é o dia em que uma biblioteca com ICU passa
 * a se pagar.
 */
export function contagem(n: number, uma: string, varias: string): string {
  return `${formatarInteiro(n)} ${n === 1 ? uma : varias}`;
}

/**
 * Uma frase com marcação no meio, como **dado**.
 *
 * Nasceu em `/adms`, onde o escopo é "Assertividade e lucro por unidade de
 * **todos os meses**. A taxa considera apenas apostas finalizadas." — com o
 * nome do período em negrito no meio da frase.
 *
 * ## Por que não partir a frase em "antes" e "depois"
 *
 * Porque trava a ordem das palavras. Em português o período vem depois da
 * preposição; noutro idioma pode vir antes, ou a frase pode se reorganizar
 * inteira. Duas entradas chamadas "antes" e "depois" obrigam a tradução a
 * caber na gramática do português, que é exatamente o que esta issue existe
 * para desfazer.
 *
 * ## Por que dado, e não JSX
 *
 * Para o dicionário continuar `.ts` e cair no `include: ["src/**\/*.test.ts"]`
 * do vitest. Entrada com JSX dentro mudaria a extensão do arquivo e o tiraria
 * da suíte de unidade — e é na suíte de unidade que mora a trava que prova
 * que a frase não mudou.
 *
 * Quem decide **como** o trecho forte aparece é a tela, não o dicionário.
 *
 * ## O `papel`, e por que ele não é estilo
 *
 * Sem papel é o destaque comum da tela — o que `/adms` e `/estatisticas` já
 * desenham com `font-semibold text-[var(--text)]`.
 *
 * O Painel precisou de mais, porque a frase dele tem **dois** trechos
 * destacados e a tela os desenha diferente: o nome do período com esse mesmo
 * destaque, e o intervalo de datas dentro de um `<strong>`, que tem outro peso
 * e outra cor. O `papel` diz **qual trecho é qual**; continua sendo a tela que
 * decide como cada um aparece. É a diferença entre dizer "isto é ênfase" e
 * dizer "isto é negrito" — a primeira sobrevive à troca de idioma.
 *
 * - `recorte`: o intervalo de datas que estreita a frase.
 * - `valor`: um número cujo sinal a tela pinta, e que por isso ela não pode
 *   receber já formatado numa string junto do resto.
 * - `perda`: um valor que a frase diz que se perde. Nasceu na calculadora, na
 *   frase que tem dois números destacados — a soma das probabilidades, que sai
 *   neutra, e o dinheiro que se perderia, que sai em vermelho.
 * - `aviso`: a abertura de um aviso, que a tela pinta em âmbar. Nasceu no
 *   seletor de unidade, na frase que diz que o recálculo é simulação: ela
 *   abre com "Simulação aproximada, não resultado exato." em âmbar e tem, no
 *   meio, um segundo destaque com a ênfase comum. Dois destaques, duas cores.
 *
 * Frase com um destaque só não precisa de papel: quem desenha é o ponto de
 * chamada, e ele decide sozinho. O papel existe para a frase que tem **dois**
 * destaques e os desenha diferente.
 */
export type Trecho =
  | string
  | { forte: string; papel?: "recorte" | "valor" | "perda" | "aviso" };

/**
 * O período que a tela está olhando, do jeito que `periodoDaAba` o monta.
 *
 * Duas partes, e não uma frase pronta, porque o agregado não é um mês: o
 * consolidado vira "de todos os meses" e um mês vira "de Novembro26". Quem
 * monta a frase é cada seção do dicionário.
 *
 * Estava escrito à mão em Adms. Subiu para cá na segunda tela que precisou
 * dele, em vez de virar a terceira cópia do mesmo par de campos.
 */
export type Periodo = { prefixo: string; nome: string };

/**
 * Mês e ano, do jeito que `lib/calendario.ts` e `lib/periodo.ts` os devolvem.
 *
 * Declarado aqui e não importado, pelo mesmo motivo de `Periodo`: a tipagem
 * estrutural casa os dois lados, e a camada de texto não passa a depender da
 * biblioteca de contas. A seta da #151 é `src/texto` → `src/lib`, e o jeito
 * mais barato de obedecê-la é não ter seta nenhuma.
 *
 * Não é exportado: ninguém de fora precisa nomear o tipo, e este arquivo tem
 * regra escrita contra export sem consumidor — ver o topo.
 */
type MesEAno = { ano: number; mes: number };

/** Os doze meses, como chave do mapa de nomes. */
type MesDoAno = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * O nome de cada mês: mapa de **número para rótulo**, indexado pelo 1-12 que o
 * `lib` usa. Eram duas cópias idênticas, em `lib/periodo.ts` e
 * `lib/calendario.ts`, e vieram para cá na #151.
 *
 * ## Em minúscula, e isso é requisito
 *
 * O nome entra no meio de frase — "desde abril de 2026", "Total de agosto de
 * 2026" — e o cabeçalho do calendário só **parece** capitalizado: quem põe a
 * maiúscula lá é o CSS, com `first-letter:uppercase`. Capitalizar aqui
 * duplicaria a maiúscula no cabeçalho e estragaria as frases.
 *
 * ## Os doze **maiúsculos** de `lib/constants.ts` não são estes
 *
 * Lá eles montam o nome da aba da planilha — "Agosto26" — e `ordemDaAba` os lê
 * de volta. Mesmas doze palavras, dois papéis sem relação: traduzir os de lá
 * faz o site pedir "August26" a uma planilha que só tem "Agosto26", a leitura
 * cai no caminho de reserva, a ordenação zera e **nada fica vermelho**. É a
 * mesma fronteira que `selos.ts` descreve para "Futebol" e que `lib/padroes.ts`
 * registra do outro lado.
 *
 * As duas aparecem na mesma tela: o Painel escreve "Agosto26" no seletor de
 * aba e "agosto de 2026" no calendário, uma do lado da outra.
 *
 * ## Por que o índice leva um `as`, e por que ele não é dívida nova
 *
 * O `satisfies` cobra as doze chaves: mês sem nome não compila, e nome que
 * sobrou de uma chave apagada também não. O preço é que `MesEAno["mes"]` é
 * `number`, e indexar um registro de doze chaves com `number` não passa.
 *
 * Estreitar `mes` para a união empurraria três conversões para dentro de
 * `src/lib` — `ordem % 100`, `c % 100` e o `split("/")` do primeiro dia —, que
 * é pior. E a exposição é exatamente a que `NOMES[mes - 1]` já tinha antes
 * desta mudança: `MesEAno` só nasce de data lida, nunca de número digitado.
 */
const MESES = {
  1: "janeiro",
  2: "fevereiro",
  3: "março",
  4: "abril",
  5: "maio",
  6: "junho",
  7: "julho",
  8: "agosto",
  9: "setembro",
  10: "outubro",
  11: "novembro",
  12: "dezembro",
} as const satisfies Record<MesDoAno, string>;

/** `{ ano: 2026, mes: 9 }` → "setembro de 2026". Era `nomeDoMes`, no `lib`. */
export function mesEAno({ ano, mes }: MesEAno): string {
  return `${MESES[mes as MesDoAno]} de ${ano}`;
}

/**
 * O intervalo de datas em palavras: "dia 24/08/2026", "24/08/2026 a
 * 26/08/2026", "a partir de 24/08/2026", "até 26/08/2026".
 *
 * Eram as quatro preposições de `rotuloDoPeriodo`, em `lib/date.ts`, que
 * devolvia a frase pronta. Vieram para cá na #151, e a biblioteca passou a
 * devolver qual dos quatro casos é — `intervaloDeDatas`. As datas continuam
 * formatadas lá, porque número com separador não é rótulo.
 *
 * ## Por que aqui, e não no dicionário de uma tela
 *
 * Porque duas precisam das mesmas palavras, em três lugares: o subtítulo do
 * Painel, o selo da janela do gráfico dele, e o subtítulo de `/apostas`. É a
 * regra escrita no topo deste arquivo, a mesma que trouxe os doze meses.
 *
 * ## Vazio quando não há intervalo, e isso é contrato
 *
 * `rotuloDoPeriodo` devolvia `""` nesse caso, e o `Recorte` de `painel.ts` tem
 * docblock que se apoia nisso para explicar por que `comIntervalo` vem separado
 * de `intervalo`. Devolver `""` aqui mantém aquela afirmação verdadeira.
 *
 * ## Por que o tipo é importado, ao contrário de `MesEAno` e `Periodo`
 *
 * Aqueles dois são registros de campos simples: a tipagem estrutural casa os
 * dois lados e declarar à mão não custa garantia nenhuma. `Intervalo` é união
 * discriminada, e aí importar **compra** uma: o `switch` abaixo cobre a união
 * inteira, então um quinto caso em `lib/date.ts` deixa esta função sem retorno
 * em todos os caminhos e o `tsc` vermelho **aqui**, onde o conserto mora. Uma
 * cópia escrita à mão só ficaria vermelha no ponto de chamada.
 */
export function intervaloEmPalavras(intervalo: Intervalo | null): string {
  if (!intervalo) return "";
  switch (intervalo.tipo) {
    case "dia":
      return `dia ${intervalo.dia}`;
    case "deAte":
      return `${intervalo.de} a ${intervalo.ate}`;
    case "desde":
      return `a partir de ${intervalo.de}`;
    case "ate":
      return `até ${intervalo.ate}`;
  }
}

/**
 * O período em palavras, a partir da aba: "de todos os meses" ou "de
 * Agosto26", já partido nas duas partes que o `Periodo` tem.
 *
 * As duas palavras — o `"de"` e o `"todos os meses"` — eram de `trechoDaAba`,
 * em `lib/constants.ts`, e vieram para cá na #151. A biblioteca passou a
 * devolver qual aba é, e não a frase.
 *
 * ## Por que aqui, e não no dicionário de uma tela
 *
 * Porque **quatro** telas chamam isto: `/painel`, `/apostas`, `/estatisticas` e
 * `/adms`. É a regra escrita no topo deste arquivo, e `Periodo` já tinha subido
 * para cá pelo mesmo motivo.
 *
 * ## O nome do mês não passa por tradução
 *
 * No caso `mes`, o nome entra e sai igual: é "Agosto26", o nome da aba da
 * planilha, e `ordemDaAba` o lê de volta. Só o caso `todas` tem palavra escrita
 * aqui. É a mesma fronteira dos doze meses capitalizados de `lib/constants.ts`,
 * que o docblock de `MESES` descreve do outro lado.
 *
 * ## O `prefixo` continua existindo, e isso é decisão de outra issue
 *
 * Pelo princípio escrito no docblock de `Trecho`, logo acima, ele não deveria:
 * partir a frase em "antes" e "depois" trava a ordem das palavras, e os quinze
 * lugares que escrevem `${p.prefixo} ${p.nome}` nos quatro dicionários obrigam
 * a preposição a vir antes do nome.
 *
 * Matá-lo é mudança de forma nos quinze, e a #151 pede um PR por decisão: aqui
 * as duas palavras só mudam de camada, e a saída fica idêntica. A contradição
 * está registrada em issue própria.
 */
export function periodoDaAba(aba: Aba): Periodo {
  return aba.tipo === "todas"
    ? { prefixo: "de", nome: "todos os meses" }
    : { prefixo: "de", nome: aba.nome };
}

/**
 * O rótulo curto da aba, para título entre parênteses: "Geral" ou "Agosto26".
 *
 * Era `rotuloDaAba`, em `lib/constants.ts`, e veio para cá na #151 — a última
 * palavra de tela que aquele arquivo guardava.
 *
 * ## "Geral" é homógrafo de uma sentinela, e os dois não podem encostar
 *
 * `ADM_GERAL`, em `lib/padroes.ts`, também vale "Geral": é o adm que a planilha
 * não informou, e `/apostas` **compara** contra ele para esconder o selo.
 * Mesma palavra, papéis sem relação nenhuma.
 *
 * Esta aqui se traduz; aquela não. Unificar as duas por parecerem iguais faz o
 * selo do adm aparecer sempre, sem erro — é o pior defeito pequeno que a #151
 * mapeou. Por isso este arquivo não importa nada de `padroes.ts`, e há teste
 * que confere isso.
 *
 * ## E não é mais o nome do arquivo baixado
 *
 * Até a #151, `csv.ts` fazia `rotuloDaAba(aba).toLowerCase()` e emendava o
 * resultado no nome do CSV. Um rótulo de tela decidia nome de arquivo: bastava
 * traduzir para "Resumo Geral" ou "Résumé" para o nome sair com espaço ou
 * acento, e o e2e peneira com `/^geogetips-[a-z0-9]+-green\.csv$/`.
 *
 * Agora o arquivo tem fatia própria, em `csv.ts`, que é slug e não rótulo. As
 * duas coincidem hoje, em minúscula, e podem divergir amanhã sem quebrar nada:
 * o arquivo baixado é aberto pelo Excel de quem baixou, não pela página.
 */
export function rotuloDaAba(aba: Aba): string {
  return aba.tipo === "todas" ? "Geral" : aba.nome;
}
