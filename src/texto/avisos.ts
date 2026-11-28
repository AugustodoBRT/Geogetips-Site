import type { Trecho } from "./forma";

/**
 * O que o site diz sobre o **estado dos dados**.
 *
 * Cinco entradas, de quatro arquivos: `components/AvisoDados.tsx`,
 * `components/BarraDeProgresso.tsx` e os dois hooks que buscam os dados,
 * `useBets.ts` e `useResumoMensal.ts`. Todas aparecem nas mesmas cinco telas
 * de dados, e por isso são arquivo próprio, como `controles.ts`.
 *
 * São os três estados em que os números na tela não são o que parecem: ainda
 * **carregando**, leitura que **falhou**, ou site em **demonstração**. Ficam
 * juntos por isso, e não por serem do mesmo componente — a barra de progresso
 * não tem nada a ver com os avisos em caixa, a não ser dizer a mesma coisa
 * num terceiro tempo.
 *
 * ## O erro não é alcançado pela suíte de tela
 *
 * `AvisoErro` só aparece quando a leitura da planilha falha, e o build da
 * suíte roda com `NEXT_PUBLIC_USE_MOCK=1`, que nunca falha. As duas frases
 * dele foram conferidas letra por letra contra o componente de antes.
 *
 * O `AvisoMock`, esse é medido: é justamente o que o modo demonstração acende.
 *
 * ## A mensagem do erro tem duas origens, e só uma vem para cá
 *
 * `AvisoErro` recebe a mensagem por prop, e ela pode ser de dois tipos.
 *
 * Quando a resposta chega e diz o que deu errado, o texto é **da planilha** —
 * dado, do mesmo tipo que o nome cru da casa no selo, e traduzi-lo seria
 * traduzir a resposta do Google. Esse fica fora.
 *
 * Quando a busca nem chega a responder, quem escreve a frase é o nosso
 * código, nos dois hooks — e a #127 nomeia essa duplicata na abertura: "a
 * frase 'Não foi possível falar com o servidor…' nos 2 hooks". Essa é
 * interface, é uma entrada só, e é `semServidor`.
 */

const AVISOS = {
  /**
   * O nome da barra fina do topo, e só no áudio: a barra é dois pixels de
   * altura, sem texto. Quem enxerga vê o fio atravessar; quem não enxerga
   * ouve isto.
   */
  carregando: "Carregando dados da planilha",

  erro: {
    titulo: "Não foi possível ler a planilha",
    tentar: "Tentar novamente",

    /**
     * Quando a busca não chega a ter resposta. Escrita pelos dois hooks, que
     * a entregam como a `mensagem` do aviso.
     *
     * Uma entrada para os dois: eram duas cópias iguais, e vê-las divergirem
     * seria defeito.
     */
    semServidor: "Não foi possível falar com o servidor. Verifique sua conexão.",
  },

  /**
   * O aviso de demonstração, com a abertura destacada.
   *
   * Um destaque só, e por isso sem papel: quem decide que ele sai em âmbar é a
   * tela. É a mesma forma do aviso de simulação do seletor de unidade, que tem
   * **dois** destaques e por isso precisou de papel.
   */
  mock: (): Trecho[] => [
    { forte: "Dados de demonstração." },
    " Os números abaixo são fictícios e não refletem resultados reais do grupo.",
  ],
} as const;

/** O acessador. É a única linha desta seção que a #128 vai mexer. */
export function textoDosAvisos() {
  return AVISOS;
}
