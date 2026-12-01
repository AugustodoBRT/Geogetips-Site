/**
 * Garante que os templates do painel-ponte compilam no Apps Script.
 *
 * O motor de template do Google transforma os scriptlets em JavaScript antes
 * de executar, e duas coisas inocentes à vista quebram essa transformação.
 * As duas já derrubaram a página em produção, e nenhuma aparece em lint, em
 * tipo ou em teste de unidade — só na hora em que alguém abre o endereço:
 *
 *   1. Ponto e vírgula DENTRO de um scriptlet de saída.
 *      `<?!= include('estilo'); ?>` vira `output.append(include('estilo');)`,
 *      que não compila.
 *
 *   2. Os delimitadores escritos em texto, inclusive dentro de comentário de
 *      JavaScript. O motor não lê comentário: vê o símbolo e tenta compilar o
 *      que estiver entre eles.
 *
 * O erro resultante é um `SyntaxError: Unexpected token` apontando para a
 * linha do `.evaluate()` no Painel.gs — ou seja, para onde o template é
 * compilado, e não para onde está o defeito. Daí o custo de descobrir isso à
 * mão, e daí esta checagem.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const pasta = join(dirname(fileURLToPath(import.meta.url)), "..", "apps-script");
const problemas = [];

/** Um scriptlet inteiro, com o que vem entre os delimitadores. */
const SCRIPTLET = /<\?(=|!=)?([\s\S]*?)\?>/g;

/** Linha que é só comentário de JavaScript (`//`) ou de bloco (`*`). */
const SO_COMENTARIO = /^\s*(\/\/|\*|\/\*)/;

const arquivos = readdirSync(pasta).filter((n) => n.endsWith(".html"));

for (const arquivo of arquivos) {
  const texto = readFileSync(join(pasta, arquivo), "utf8");

  // 1. ponto e vírgula dentro de scriptlet de saída (`<?= ?>` e `<?!= ?>`).
  //    No scriptlet de código puro (`<? ?>`) o `;` é legítimo.
  for (const [inteiro, tipo, corpo] of texto.matchAll(SCRIPTLET)) {
    if (!tipo) continue;
    if (corpo.includes(";")) {
      problemas.push(
        `${arquivo}: scriptlet de saída com ponto e vírgula — ${inteiro.trim()}`
      );
    }
    if (corpo.trim() === "") {
      problemas.push(`${arquivo}: scriptlet de saída vazio — ${inteiro.trim()}`);
    }
  }

  // 2. delimitador dentro de linha que é só comentário.
  texto.split("\n").forEach((linha, i) => {
    if (!SO_COMENTARIO.test(linha)) return;
    if (linha.includes("<?") || linha.includes("?>")) {
      problemas.push(
        `${arquivo}:${i + 1}: delimitador de scriptlet dentro de comentário — ` +
          "o motor de template não lê comentário de JavaScript"
      );
    }
    if (linha.includes("</script>")) {
      problemas.push(
        `${arquivo}:${i + 1}: etiqueta de fechamento de script dentro de ` +
          "comentário — o parser de HTML fecha o bloco ali"
      );
    }
  });
}

if (problemas.length) {
  console.error("Template do painel-ponte não compilaria no Apps Script:");
  for (const p of problemas) console.error(`  - ${p}`);
  process.exit(1);
}

console.log(
  `Templates do painel-ponte conferidos: ${arquivos.length} arquivos, ` +
    "nenhum scriptlet que o Apps Script recusaria."
);
