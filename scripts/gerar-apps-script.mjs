/**
 * Gera os dois arquivos do painel-ponte que NÃO se escrevem à mão:
 * `apps-script/Contas.gs` (as contas) e `apps-script/estilo.html` (a paleta).
 *
 * **As contas.** O painel mostra os mesmos números que o site, e a única
 * forma de garantir isso é não reescrever as regras: ROI inclui anuladas e
 * pendentes no investido, taxa de acerto só olha finalizadas, VOID zera o
 * lucro. Reimplementar isso à mão faz os dois painéis divergirem em algum
 * mês — e o site se apresenta como "os números batem com a planilha".
 *
 * **A paleta.** Mesma história, e o projeto já tropeçou nela: o comentário do
 * tailwind.config.ts conta que uma segunda lista de cores ficou desatualizada
 * e virou armadilha, e o `checar:cores` existe por causa da terceira. Uma
 * quarta cópia, dentro do HTML do painel, nasceria com o mesmo destino. Então
 * os tokens são extraídos do globals.css na hora de gerar.
 *
 * Rode `npm run gerar:contas` depois de mexer em stats.ts, dias.ts, linhas.ts,
 * constants.ts ou nos blocos de token do globals.css, e commite o resultado:
 * quem publica roda `clasp push`, não este script.
 *
 * O Apps Script não tem módulos — todo arquivo divide o mesmo escopo global.
 * Por isso a saída é um IIFE com nome: o resto do projeto chama
 * `Contas.computeStatsFromBets(...)`.
 */
import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const pasta = join(raiz, "apps-script");
await mkdir(pasta, { recursive: true });

/* ------------------------------------------------------------------ contas */

/**
 * O que o painel usa. Entrada enxuta de propósito: o esbuild só carrega o que
 * daqui for alcançável, e assim `sheets.ts` (que depende de googleapis) fica
 * de fora sem precisar de exclusão explícita.
 */
const ENTRADA = `
export { computeStatsFromBets, taxaDeAcerto, calcularRoi, mediaDeOdd } from "./src/lib/stats";
export { agruparPorDia } from "./src/lib/dias";
export { linhasParaBets, parseCurrency, parseOdd, parseResultado } from "./src/lib/linhas";
export { reaisParaUnidades, abaDoMesAtual, ordemDaAba, VALOR_UNIDADE } from "./src/lib/constants";
export { parseDateTimestamp } from "./src/lib/date";
`;

const AVISO = (origem) => `/**
 * ARQUIVO GERADO — não edite aqui.
 *
 * Sai de ${origem} via scripts/gerar-apps-script.mjs.
 * Rode \`npm run gerar:contas\` depois de mudar a origem. Editar este arquivo
 * faz o painel divergir do site, que é exatamente o que ele existe para
 * impedir.
 */
`;

await build({
  stdin: { contents: ENTRADA, resolveDir: raiz, loader: "ts", sourcefile: "contas.ts" },
  bundle: true,
  format: "iife",
  globalName: "Contas",
  // O runtime V8 do Apps Script não é um navegador moderno; es2019 passa longe
  // da borda e não custa nada aqui.
  target: "es2019",
  // constants.ts lê NEXT_PUBLIC_SITE_URL para montar URL absoluta. No Apps
  // Script não existe `process`, e o painel não usa esse endereço — mas sem
  // o define o bundle quebraria na primeira linha executada.
  define: { "process.env.NEXT_PUBLIC_SITE_URL": '""' },
  banner: { js: AVISO("src/lib/{stats,dias,linhas,constants,date}.ts") },
  legalComments: "none",
  outfile: join(pasta, "Contas.gs"),
});

const contas = await readFile(join(pasta, "Contas.gs"), "utf8");

/* ------------------------------------------------------------------ paleta */

const css = await readFile(join(raiz, "src", "app", "globals.css"), "utf8");

/**
 * Um bloco de declarações do globals.css, pelo seletor.
 *
 * Mesmo recorte que o `checar:cores` faz, e pelo mesmo motivo: os dois temas
 * declaram os mesmos tokens com valores diferentes, então ler o arquivo
 * inteiro de uma vez não serve.
 */
function blocoCss(seletor) {
  const inicio = css.indexOf(`\n${seletor} {`);
  if (inicio === -1) return null;
  const fim = css.indexOf("\n}", inicio);
  return css.slice(inicio + 1, fim + 2);
}

const BLOCOS = [":root", ':root[data-tema="escuro"]'];
const paleta = BLOCOS.map((seletor) => {
  const bloco = blocoCss(seletor);
  if (!bloco) {
    console.error(
      `Bloco ${seletor} não existe no globals.css — o painel ficaria sem paleta.`
    );
    process.exit(1);
  }
  return bloco;
});

/**
 * O CSS do painel: os tokens dos dois temas, extraídos acima, mais o enxoval
 * mínimo de tipografia e cartão. O layout não sai do site (React não roda
 * aqui), mas cor, fonte e raio saem — é o que faz o painel parecer da mesma
 * casa.
 */
const ESTILO = `<style>
${paleta.join("\n")}

/* Daqui para baixo é do painel, não do site: o site monta isto com Tailwind,
   que não existe aqui. Os VALORES todos vêm dos tokens acima. */

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 15px;
  line-height: 1.6;
  background: var(--bg);
  color: var(--text);
  -webkit-font-smoothing: antialiased;
  padding: 24px 20px 64px;
}

.faixa { max-width: 1120px; margin: 0 auto; }

h1 {
  font-family: "DM Serif Display", Georgia, serif;
  font-weight: 400;
  font-size: 2rem;
  letter-spacing: -0.01em;
}

.sub { color: var(--text-2); font-size: 0.9rem; margin-top: 2px; }

.cartoes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  margin-top: 28px;
}

.cartao {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.rotulo {
  color: var(--text-3);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 600;
}

.valor {
  font-family: "JetBrains Mono", "SF Mono", monospace;
  font-size: 1.6rem;
  font-weight: 600;
  margin-top: 6px;
  letter-spacing: -0.02em;
}

.verde { color: var(--green); }
.vermelho { color: var(--red); }

.grafico {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 20px;
  margin-top: 12px;
}

.rodape {
  margin-top: 28px;
  color: var(--text-3);
  font-size: 0.8rem;
  text-align: center;
}

.rodape a { color: var(--accent); }

.erro {
  background: var(--red-soft);
  border: 1px solid var(--red);
  border-radius: 12px;
  padding: 16px 18px;
  color: var(--red);
}
</style>
`;

await writeFile(
  join(pasta, "estilo.html"),
  `<!-- ${AVISO("src/app/globals.css")
    .replace(/^\/\*\*\n \* | \*\/\n$/g, "")
    .replace(/^ \* ?/gm, "")} -->\n${ESTILO}`,
  "utf8"
);

console.log(`apps-script/Contas.gs    — ${contas.split("\n").length} linhas`);
console.log(`apps-script/estilo.html  — ${BLOCOS.length} blocos de token do globals.css`);
