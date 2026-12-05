import { type NextRequest, NextResponse } from "next/server";
import { destinoDoIdioma } from "@/lib/caminhos";

/**
 * Põe o prefixo de idioma em quem chegou sem ele (#128).
 *
 * `/` vai para `/en`, que foi a decisão, e `/dashboard` vai para
 * `/en/dashboard`: endereço sem o prefixo continua levando à página. O 404 não
 * depende daqui — quem o serve é `src/app/not-found.tsx`, na raiz.
 *
 * ## 307, e não 308
 *
 * O redirecionamento é temporário de propósito. Com o segundo idioma, `/`
 * passa a olhar o `Accept-Language` em vez de mandar sempre para `/en` — e um
 * 308 já estaria guardado no navegador de quem visitou antes, sem data para
 * vencer.
 *
 * A decisão em si está em `destinoDoIdioma`, em `src/lib/caminhos.ts`, onde os
 * testes a alcançam sem subir servidor.
 */
export function middleware(pedido: NextRequest): NextResponse {
  const destino = destinoDoIdioma(pedido.nextUrl.pathname);
  if (!destino) return NextResponse.next();

  const url = pedido.nextUrl.clone();
  url.pathname = destino;
  return NextResponse.redirect(url);
}

/**
 * O que o middleware nem chega a ver.
 *
 * `_next/static` e `_next/image` são o empacotador e o otimizador de imagem:
 * são a maioria dos pedidos de uma visita, e nenhum deles é página. Deixar
 * fora do filtro é mais barato do que decidir e devolver `next()`.
 */
export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
