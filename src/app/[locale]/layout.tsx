import { caminho, type Idioma, IDIOMAS, idiomaPublicado, textoEm } from "@/lib/caminhos";
import { idiomasAlternativos } from "@/lib/metadados";
import { textoDasRotas } from "@/texto/rotas";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

const { titulo: TITULO, descricao: DESCRICAO } = textoDasRotas().home;

/** As páginas que o Next gera: uma árvore por idioma publicado. */
export function generateStaticParams(): { locale: Idioma }[] {
  return IDIOMAS.map((locale) => ({ locale }));
}

/**
 * Fora de `generateStaticParams`, 404.
 *
 * O segmento `[locale]` casa com qualquer coisa, e sem isto `/qualquer-coisa`
 * renderizaria a home inteira como se fosse um idioma — endereço que o
 * buscador indexaria e que nunca deixaria de existir.
 */
export const dynamicParams = false;

/** Os parâmetros da rota chegam como promessa no Next 15. */
interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

/**
 * Os metadados da home — o que depende do idioma da URL.
 *
 * É `generateMetadata`, e não `export const metadata`, porque um `const` não vê
 * os parâmetros da rota, e o canônico e o `hreflang` saem do idioma.
 *
 * O que **não** está aqui, e sim no layout da raiz: `metadataBase`,
 * `title.template`, `description`, `applicationName`, `keywords` e `robots`.
 * Nenhum deles depende do idioma, e a raiz precisa deles para a rota
 * `/_not-found` sair com título e `metadataBase` resolvido.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!idiomaPublicado(locale)) notFound();
  const url = caminho("home", locale);

  return {
    alternates: { canonical: url, languages: idiomasAlternativos("home") },
    openGraph: {
      type: "website",
      locale: textoEm(locale).og,
      url,
      siteName: "GeogeTips",
      title: TITULO,
      description: DESCRICAO,
    },
    twitter: {
      card: "summary_large_image",
      site: "@GeogeTips",
      title: TITULO,
      description: DESCRICAO,
    },
  };
}

/**
 * O segmento do idioma não desenha nada: `<html>`, `<body>` e a moldura estão
 * no layout da raiz (ver o docblock de `src/app/layout.tsx`, que explica por
 * que eles voltaram para lá). Aqui ficam `generateStaticParams`,
 * `dynamicParams` e os metadados que dependem do idioma.
 */
export default async function LayoutDoIdioma({ children, params }: Props) {
  const { locale } = await params;
  // `dynamicParams = false` já barra o que não está publicado; esta pergunta
  // existe para o tipo: sem ela `locale` seria `string`.
  if (!idiomaPublicado(locale)) notFound();

  return children;
}
