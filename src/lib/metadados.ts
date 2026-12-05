import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  caminho,
  type ChaveDeRota,
  type Idioma,
  IDIOMA_PADRAO,
  IDIOMAS,
  idiomaPublicado,
  textoEm,
} from "./caminhos";

interface Pagina {
  titulo: string;
  descricao: string;
  /** A chave da rota, que não se traduz. O caminho sai dela e do idioma. */
  rota: ChaveDeRota;
  idioma: Idioma;
}

/**
 * Os `hreflang` de uma rota: um por idioma publicado, mais o `x-default`.
 *
 * Com **um** idioma isso parece inútil e não é: um conjunto de hreflang tem de
 * ser auto-referente para o buscador aceitá-lo, ou seja, a página precisa
 * apontar para si mesma. E o `x-default` diz para onde mandar quem não casa
 * com nenhum idioma.
 *
 * A **chave** é a língua do texto (`textoEm`), e não o segmento da URL. O
 * hreflang serve para o buscador escolher a quem servir cada endereço: dizer
 * `en -> /en` enquanto o texto estivesse em português pediria para servir uma
 * página portuguesa a quem fala inglês. Entre a #128 e a #218 saía
 * `pt-BR -> /en`, que era o que de fato existia; a #218 traduziu o dicionário,
 * e hoje os dois lados coincidem: sai `en -> /en`. Ver a tabela `TEXTO_EM` em
 * `caminhos.ts`.
 *
 * Quando o segundo idioma entrar, esta função já o inclui sem ninguém mexer
 * nela: ela percorre `IDIOMAS`.
 */
export function idiomasAlternativos(rota: ChaveDeRota): Record<string, string> {
  const mapa: Record<string, string> = {};
  for (const idioma of IDIOMAS) {
    mapa[textoEm(idioma).lang] = caminho(rota, idioma);
  }
  mapa["x-default"] = caminho(rota, IDIOMA_PADRAO);
  return mapa;
}

/**
 * Metadados de uma página interna.
 *
 * As páginas são client components e não podem exportar `metadata`, então cada
 * rota ganhou um layout.tsx só para isto. Antes as seis saíam com o mesmo
 * <title>: aba do navegador, histórico e resultado de busca não distinguiam o
 * Painel das Apostas.
 *
 * O openGraph vai inteiro, e não só o título: um openGraph declarado numa rota
 * substitui o do layout raiz em vez de se mesclar com ele, e o preview do link
 * perderia siteName e locale.
 *
 * ## Recebe a chave da rota, e não o caminho (#128)
 *
 * Não é exportada: quem chama de fora é `metadadosDaRota`, que espera o
 * `params` antes. Exportar as duas deixaria a porta sem o estreitamento de
 * tipo que ela faz.
 *
 * O caminho sai de `caminhos.ts`, a partir da chave e do idioma. Antes era
 * `caminho: "/painel"`, datilografado em sete lugares — e cada um deles era uma
 * chance de o canônico apontar para um endereço que não existe mais.
 */
function metadadosDaPagina({ titulo, descricao, rota, idioma }: Pagina): Metadata {
  const tituloCompleto = `${titulo} · GeogeTips`;
  const url = caminho(rota, idioma);
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: url, languages: idiomasAlternativos(rota) },
    openGraph: {
      type: "website",
      locale: textoEm(idioma).og,
      siteName: "GeogeTips",
      url,
      title: tituloCompleto,
      description: descricao,
    },
    twitter: {
      card: "summary_large_image",
      site: "@GeogeTips",
      title: tituloCompleto,
      description: descricao,
    },
  };
}

/** O que o Next entrega a uma rota sob `[locale]`. */
export interface ParamsDeIdioma {
  params: Promise<{ locale: string }>;
}

/**
 * Os metadados de uma rota interna, a partir da chave e do idioma da URL.
 *
 * As sete rotas faziam isto com `export const metadata`, e um `const` não vê
 * os parâmetros da rota — então o canônico era datilografado em cada uma.
 * Aqui o caminho sai de `caminhos.ts`, e a espera do `params` (promessa, no
 * Next 15) acontece num lugar só.
 *
 * O 404 é defensivo: `dynamicParams = false` no layout do segmento já barra
 * idioma que não esteja publicado. Ele está aqui porque é o que **estreita o
 * tipo** — sem ele `locale` seria `string`, e o canônico sairia com o que
 * viesse na URL.
 */
export async function metadadosDaRota(
  rota: ChaveDeRota,
  texto: { titulo: string; descricao: string },
  params: Promise<{ locale: string }>
): Promise<Metadata> {
  const { locale } = await params;
  if (!idiomaPublicado(locale)) notFound();
  return metadadosDaPagina({ ...texto, rota, idioma: locale });
}
