/**
 * As quatro faces que a imagem de compartilhamento escreve, e a regra de
 * recurso quando a busca falha.
 *
 * ## Por que há uma fonte no repositório (#184)
 *
 * A imagem busca as quatro no Google Fonts em tempo de build. O docblock de
 * `carregarFonte` prometia que, se a busca falhasse, a imagem sairia na fonte
 * genérica — *"preview de link sem fonte bonita é melhor que preview nenhum"*.
 *
 * A promessa não se cumpria. Com as quatro nulas a lista ficava **vazia**, e o
 * Satori exige pelo menos uma: ele lançava `No fonts are loaded`, e o build
 * morria na prerenderização de `/opengraph-image`. Medido numa tarde de rede
 * ruim: `fonts.gstatic.com` respondendo em 10 106 ms contra um teto de 5 000.
 *
 * Com a fonte de recurso, a lista nunca fica vazia e a degradação acontece de
 * verdade — face a face, só nas que falharam.
 *
 * ## Por que a face inteira, e não um recorte
 *
 * Recortar a fonte pelos caracteres que a imagem escreve daria alguns KB em
 * vez de 69, mas criaria amarra: o recorte teria de ser refeito toda vez que o
 * texto mudasse, e nada cobraria isso. Uma face inteira não tem acoplamento
 * nenhum com o texto.
 *
 * É a DM Serif Display, que é a face do título — assim a imagem degradada
 * mantém o serif da marca onde ele mais aparece. Licença OFL, ao lado do
 * arquivo.
 */

/** Uma face como o Satori a recebe, menos os bytes. */
export interface FaceDaImagem {
  name: string;
  weight: 400 | 600 | 700;
  style: "normal" | "italic";
}

/**
 * As quatro, **na ordem em que a imagem as busca**.
 *
 * A ordem é contrato: `fontesDaImagem` casa esta lista com o resultado do
 * `Promise.all` por posição. Trocar a ordem de um dos dois lados sem o outro
 * daria à face os bytes da vizinha — e `compartilhamento.test.ts` lê o código
 * do gerador para cobrar que as duas ordens continuem iguais.
 */
export const FACES_DA_IMAGEM: readonly FaceDaImagem[] = [
  { name: "DM Serif Display", weight: 400, style: "normal" },
  { name: "DM Serif Display", weight: 400, style: "italic" },
  { name: "Inter", weight: 700, style: "normal" },
  { name: "Inter", weight: 600, style: "normal" },
];

/**
 * Monta a lista que vai ao Satori, pondo o recurso onde a busca falhou.
 *
 * Genérica no tipo dos bytes de propósito: o teste passa texto, e não
 * `ArrayBuffer`, para conferir a regra sem carregar fonte nenhuma.
 *
 * **Devolve sempre quatro entradas.** É essa a garantia que impede o build de
 * morrer: lista vazia é o único estado que o Satori recusa.
 */
export function fontesDaImagem<T>(
  buscadas: readonly (T | null)[],
  recurso: T
): (FaceDaImagem & { data: T })[] {
  return FACES_DA_IMAGEM.map((face, i) => ({ ...face, data: buscadas[i] ?? recurso }));
}
