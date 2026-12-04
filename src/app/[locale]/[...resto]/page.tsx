import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { textoDaPaginaNaoEncontrada } from "@/texto/naoEncontrada";

/**
 * Qualquer endereço sob o idioma que não seja uma das sete rotas (#128).
 *
 * Existe porque `not-found.tsx` dentro de um segmento dinâmico não é chamado
 * para endereço que não casa com rota nenhuma: o Next sobe até a raiz de
 * `app/`, que não tem mais um. Esta página casa, e a primeira coisa que faz é
 * desistir — o que entrega o 404 com a moldura do site e o menu de atalhos.
 *
 * Não é código morto: quem a alcança é o roteador, e
 * `e2e/menu-e-casas.spec.ts` confere o resultado.
 */

/**
 * O título e o `robots` do 404.
 *
 * Moravam em `not-found.tsx`, e lá deixaram de valer: o `metadata` de um
 * `not-found.tsx` só é lido quando o Next monta a rota `/_not-found` a partir
 * dele, e com o layout do `<html>` dentro de `[locale]` essa rota passou a ser
 * a interna do Next. Quem casa `/en/qualquer-coisa` é **esta** página, então o
 * título sai daqui — `e2e/celular-e-visual.spec.ts` cobra que ele exista.
 */
export const metadata: Metadata = {
  title: textoDaPaginaNaoEncontrada().titulo,
  // Página de erro não tem o que indexar, e ainda faria o buscador guardar um
  // endereço quebrado como se fosse conteúdo.
  robots: { index: false, follow: true },
};

export default function NaoCasouNada(): never {
  notFound();
}
