import { expect, test } from "@playwright/test";
import { ROTA, fim } from "./rotas";

/**
 * As seis telas abrem e mostram conteúdo.
 *
 * Teste de fumaça, de propósito: o que ele protege é que a página não fique
 * presa no esqueleto, não quebre no console e responda 200. Regra de cálculo é
 * assunto dos testes de unidade — repetir aqui custaria minutos de CI para
 * verificar o que já está verificado em milissegundos.
 */

const TELAS = [
  { caminho: "/", nome: "Home", marca: "Your bets deserve" },
  { caminho: ROTA.painel, nome: "Dashboard", marca: "Performance Dashboard" },
  { caminho: ROTA.apostas, nome: "Bets", marca: "Bet Feed" },
  { caminho: ROTA.historico, nome: "History", marca: "Month-by-Month History" },
  { caminho: ROTA.adms, nome: "Tipsters", marca: "Tipster Performance" },
  { caminho: ROTA.estatisticas, nome: "Stats", marca: "Stats" },
];

for (const tela of TELAS) {
  test(`${tela.nome} abre, responde 200 e não fica no esqueleto`, async ({ page }) => {
    const erros: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") erros.push(m.text());
    });
    page.on("pageerror", (e) => erros.push(e.message));

    const resposta = await page.goto(tela.caminho);
    expect(resposta?.status()).toBe(200);

    // Dentro do `main`, e não na página inteira: a marca de Estatísticas é
    // só "Estatísticas", que é também o rótulo do link no menu — e o menu vem
    // antes no DOM, então o `.first()` casava com a moldura. O teste de fumaça
    // dessa tela estava satisfeito sem a página ter renderizado nada.
    await expect(page.locator("main").getByText(tela.marca).first()).toBeVisible();

    // O esqueleto tem de sair. Ele ficar para sempre foi defeito de verdade:
    // com `loading.tsx`, o Next marcava a fronteira de Suspense como adiada e
    // o conteúdo nunca substituía o marcador de posição.
    await expect(page.locator(".animate-shimmer")).toHaveCount(0, {
      timeout: 15_000,
    });

    expect(erros, `erros no console em ${tela.caminho}`).toEqual([]);
  });
}

test("a navegação leva de uma tela à outra", async ({ page }) => {
  await page.goto(ROTA.painel);
  await page.getByRole("link", { name: "Bets", exact: true }).first().click();
  await expect(page).toHaveURL(fim("apostas"));
  await expect(page.getByRole("heading", { name: "Bet Feed" })).toBeVisible();
});
