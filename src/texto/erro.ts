/**
 * O texto da tela que aparece quando outra tela quebra.
 *
 * Cinco entradas, tiradas das 72 linhas de `src/app/[locale]/error.tsx`.
 *
 * É irmã de `naoEncontrada.ts`: as duas são telas de rota que ninguém procura
 * de propósito, e as duas precisam dizer o que houve e oferecer saída. A
 * diferença é de quem é a culpa — o 404 é endereço que não existe, esta é
 * defeito do site —, e por isso a frase do meio promete o que o 404 não
 * precisa prometer: que os números continuam na planilha.
 *
 * ## O único texto desta seção que a suíte de tela não alcança é todo ele
 *
 * `error.tsx` só renderiza quando um componente lança durante o desenho. Não
 * há rota que leve até ela, e provocar o erro de propósito seria código de
 * produção existindo para o teste.
 *
 * As cinco foram conferidas letra por letra contra o componente de antes, com
 * `git show main:`, e estão travadas na suíte de unidade.
 *
 * ## O que não entra
 *
 * A linha que vai para o console — "Tela quebrou:", com o `digest` ao lado —
 * fica no componente. O critério desta camada é o que vai à tela ou ao áudio,
 * e ela não vai a nenhum dos dois: é recado para quem for investigar. Mesmo
 * critério que deixou de fora o cabeçalho do CSV e o texto que a página de
 * apostas copia para a área de transferência.
 */

const ERRO = {
  /** O selo de cima, em caixa alta por CSS. */
  selo: "Algo deu errado",

  titulo: "Esta tela não carregou.",

  /**
   * A promessa do meio, que é o motivo desta tela existir em vez da mensagem
   * padrão do Next, em inglês.
   */
  texto:
    "Foi um problema do site, não dos números: eles continuam todos na planilha, " +
    "do jeito que o bot registrou. Tentar de novo costuma resolver.",

  /** Os dois caminhos de volta. */
  tentar: "Tentar de novo",
  inicio: "Voltar para o início",
} as const;

/** O acessador. É a única linha desta seção que a #128 vai mexer. */
export function textoDoErro() {
  return ERRO;
}
