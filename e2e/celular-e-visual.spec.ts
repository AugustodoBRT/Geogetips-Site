import { expect, test } from "@playwright/test";
import { ROTA, fim } from "./rotas";

/**
 * Os defeitos de tela da varredura, cada um do tamanho que apareceu.
 *
 * Nenhum deles quebra o site: a tip vira uma letra, o card fica torto, a coluna
 * some no celular, a rosca soma 101 e o 404 responde em inglês. São os que só
 * se vê usando — e, por isso mesmo, os que voltam se ninguém olhar.
 */

const CELULAR = { width: 375, height: 812 };

test("no celular a tip da última aposta cabe inteira na linha dela", async ({ page }) => {
  await page.setViewportSize(CELULAR);
  await page.goto(ROTA.painel);

  const secao = page.getByRole("region", { name: "Latest Recorded Bets" });
  await expect(secao).toBeVisible({ timeout: 15_000 });

  // A tip curta cabe inteira; a longa corta com reticências, como toda lista
  // resumida faz. O que não pode voltar é a tip espremida: antes sobravam 49 px
  // para ela num cartão de 290, e o mercado aparecia como "J…".
  const tips = secao.locator("div.w-full > span.truncate");
  await expect(tips.first()).toBeVisible();
  const espremidas = await tips.evaluateAll((els) =>
    els
      .filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth < 110)
      .map((e) => `${e.textContent?.slice(0, 24)} em ${e.clientWidth}px`)
  );
  expect(espremidas).toEqual([]);
});

test("o card de Top Esportes começa no topo, e não no meio", async ({ page }) => {
  await page.goto(ROTA.estatisticas);

  const esportes = page.getByRole("button", { name: "View every sport in detail" });
  const casas = page.getByRole("button", { name: "View every bookmaker in detail" });
  await expect(esportes).toBeVisible({ timeout: 15_000 });

  // Os dois cards são vizinhos de grade: o conteúdo do mais baixo boiava no
  // meio, porque botão centraliza na vertical o que sobra de altura.
  const topo = async (alvo: typeof esportes) =>
    alvo.evaluate((el) => {
      const caixa = el.getBoundingClientRect();
      const primeiro = el.querySelector("h2")?.getBoundingClientRect();
      return Math.round((primeiro?.top ?? 0) - caixa.top);
    });

  expect(await topo(esportes)).toBeLessThan(40);
  expect(await topo(esportes)).toBe(await topo(casas));
});

test("no celular o diálogo das casas mostra o resultado sem arrastar", async ({
  page,
}) => {
  await page.setViewportSize(CELULAR);
  await page.goto(ROTA.estatisticas);

  await page.getByRole("button", { name: "View every bookmaker in detail" }).click();
  const dialogo = page.getByRole("dialog");
  await expect(dialogo).toBeVisible();

  // Com a tabela vazia tudo aqui embaixo é verdade por trivialidade: largura
  // zero cabe em qualquer caixa, o cabeçalho aparece sem linhas, e o `if` do
  // escudo não entra. Esta linha é o que faz as três asserções significarem
  // alguma coisa — é a mesma guarda que sobreposicoes.spec.ts:102 já usa
  // para este mesmo diálogo.
  expect(await dialogo.locator("tbody tr").count()).toBeGreaterThan(0);

  // A tabela cabe na caixa do diálogo — nada de rolagem lateral escondendo a
  // última coluna, que é a que a pessoa veio ver.
  const cabe = await dialogo
    .locator("table")
    .evaluate((t) => t.scrollWidth <= (t.parentElement?.clientWidth ?? 0) + 1);
  expect(cabe).toBe(true);

  await expect(dialogo.getByRole("columnheader", { name: "Result" })).toBeVisible();
  // E o escudo da casa continua com tamanho de escudo.
  const logo = dialogo.locator("tbody img").first();
  if (await logo.count()) {
    const largura = await logo.evaluate((el) => el.getBoundingClientRect().width);
    expect(largura).toBeGreaterThan(30);
  }
});

test("a rosca de resultados soma 100%", async ({ page }) => {
  await page.goto(ROTA.estatisticas);

  const legenda = page.getByText(/^\d+ \(\d+%\)$/);
  await expect(legenda.first()).toBeVisible({ timeout: 15_000 });

  const textos = await legenda.allInnerTexts();
  const soma = textos.reduce(
    (acc, t) => acc + Number(t.match(/\((\d+)%\)/)?.[1] ?? 0),
    0
  );
  expect(soma).toBe(100);
});

/**
 * O 404 do Next vem em inglês de fábrica, e `src/app/not-found.tsx` existe para
 * substituí-lo. Até a #218 o motivo era idioma: num site que vive de parecer
 * confiável, o endereço errado não podia responder noutra língua.
 *
 * ## A guarda deixou de poder ser por idioma, e virou estrutura
 *
 * O aviso que estava aqui dizia que a linha que procurava "This page could not
 * be found" precisaria ser invertida ou apagada na virada, porque passaria a
 * proibir texto quase igual ao certo — o nosso 404 agora diz "This page does
 * not exist.", e a diferença entre as duas frases é redação, não idioma.
 *
 * Então a prova mudou de lado: em vez de proibir a frase do Next, ela **exige**
 * o que o Next não tem. A tela do site traz a voz dela e os seis atalhos, numa
 * `<nav>` com nome próprio; a tela padrão do Next é título e mais nada. O
 * docblock de `src/texto/naoEncontrada.ts` conta o outro lado da mesma troca.
 */
test("o endereço errado responde com a tela do site, e não com a do Next", async ({
  page,
}) => {
  const resposta = await page.goto("/pagina-que-nao-existe");
  expect(resposta?.status()).toBe(404);

  await expect(
    page.getByRole("heading", { name: "This page does not exist." })
  ).toBeVisible();
  const atalhos = page.getByRole("navigation", { name: "Site shortcuts" });
  await expect(atalhos).toBeVisible();
  await expect(atalhos.getByRole("link")).toHaveCount(6);
  await expect(page).toHaveTitle(/Page not found/);

  // E oferece caminho de volta que funciona.
  await page.getByRole("link", { name: /Back to home/ }).click();
  await expect(page).toHaveURL(fim("home"));
});

/**
 * O mesmo 404, lido **sem navegador**.
 *
 * O teste de cima usa a página, que hidrata — e hidratação conserta documento
 * quebrado. Este lê os bytes que o servidor manda, que é o que vê quem não roda
 * JS: o robô de prévia de link do Telegram, do WhatsApp e do Slack, e o
 * buscador no primeiro passe.
 *
 * Existe porque a #128 quebrou exatamente isto **e o teste de cima ficou
 * verde**. Com o `<html>` dentro de `[locale]`, um `notFound()` em
 * renderização dinâmica derrubava a casca do documento: o HTML servido vinha
 * `<html id="__next_error__">`, sem `lang`, com o `<body>` vazio e o título da
 * **home** no `<head>`. O conserto foi devolver o `layout.tsx` para a raiz de
 * `app/`, e o docblock de `src/app/layout.tsx` conta o caso.
 */
test("o 404 chega pronto no HTML, sem depender de JS", async ({ request }) => {
  const resposta = await request.get("/pagina-que-nao-existe");
  expect(resposta.status()).toBe(404);
  const html = await resposta.text();

  // A casca é a do site, e não a de erro do Next.
  expect(html).not.toContain('id="__next_error__"');
  expect(html).toMatch(/<html[^>]*\slang="/);
  // O conteúdo está no HTML, e não só na carga que o React hidrata.
  expect(html).toContain("This page does not exist.");
  expect(html).toMatch(/<title>Page not found[^<]*<\/title>/);
  // E o título da home não aparece no lugar do dele.
  expect(html).not.toMatch(/<title>GeogeTips — Maths/);
});

/**
 * Endereço com ponto no nome cai no 404 do site, e não na tela do Next.
 *
 * `destinoDoIdioma` deixa passar sem prefixo quem tem ponto no nome — é por
 * ali que `robots.txt` e `sitemap.xml` chegam. O que a varredura de robô pede
 * (`/index.html`, `/wp-login.php`) passa pelo mesmo buraco, e antes do conserto
 * pegava a tela padrão do Next. Os dois lados estão aqui: o que tem de
 * responder com o 404 do site, e o que tem de continuar respondendo 200.
 */
test("endereço com ponto no nome cai no 404 do site, e não na tela do Next", async ({
  request,
}) => {
  for (const endereco of ["/index.html", "/wp-login.php", "/sitemap.xml.gz"]) {
    const resposta = await request.get(endereco);
    expect(resposta.status(), endereco).toBe(404);
    const html = await resposta.text();
    expect(html, endereco).toContain("This page does not exist.");
    expect(html, endereco).not.toContain("This page could not be found");
  }

  for (const endereco of ["/robots.txt", "/sitemap.xml"]) {
    expect((await request.get(endereco)).status(), endereco).toBe(200);
  }
});

test("intervalo invertido se explica e se conserta num clique", async ({ page }) => {
  await page.goto(ROTA.apostas);
  // Os campos existem antes dos dados, e os limites do calendário só chegam com
  // a aba carregada — ler antes disso pulava o teste em silêncio.
  await expect(page.getByRole("button", { name: /^View details: / }).first()).toBeVisible(
    {
      timeout: 15_000,
    }
  );

  const de = page.locator("#periodo-de");
  const ate = page.locator("#periodo-ate");
  const primeiro = await de.getAttribute("min");
  const ultimo = await ate.getAttribute("max");
  test.skip(!primeiro || !ultimo, "a aba não trouxe datas");

  await de.fill(ultimo as string);
  await ate.fill(primeiro as string);

  const trocar = page.getByRole("button", {
    name: /The start date is after the end date/,
  });
  await expect(trocar).toBeVisible();

  await trocar.click();
  await expect(de).toHaveValue(primeiro as string);
  await expect(ate).toHaveValue(ultimo as string);
  await expect(trocar).toHaveCount(0);
});
