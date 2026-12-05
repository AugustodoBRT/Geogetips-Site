import { describe, expect, it } from "vitest";
import { IDIOMA_PADRAO, IDIOMAS } from "./caminhos";
import { idiomasAlternativos, metadadosDaRota } from "./metadados";

/**
 * O que estes testes seguram é o **argumento central da #128**: a chave do
 * `hreflang`, o `og:locale` e o `lang` do `<html>` dizem a língua do *texto*,
 * e o segmento da URL diz qual *edição* é a página. Hoje as duas respostas
 * diferem — `/en` serve português —, e a tabela `TEXTO_EM` de `caminhos.ts` é
 * o único lugar onde isso está escrito.
 *
 * Os valores esperados são **datilografados**, e não montados com `caminho()`
 * nem com `textoEm()`: um teste que recalcula com a mesma função passa até
 * quando a função está errada.
 *
 * Quando a #218 traduzir o dicionário, estes testes ficam vermelhos e pedem
 * `en`/`en_US` no lugar de `pt-BR`/`pt_BR`. Ficar vermelho ali é o serviço
 * deles: é a lista do que a tradução tem de acertar junto.
 */
describe("idiomasAlternativos", () => {
  it("a chave é a língua do texto, e não o segmento da URL", () => {
    expect(idiomasAlternativos("home")).toEqual({
      "pt-BR": "/en",
      "x-default": "/en",
    });
  });

  it("vale para rota interna, com o slug em inglês", () => {
    expect(idiomasAlternativos("painel")).toEqual({
      "pt-BR": "/en/dashboard",
      "x-default": "/en/dashboard",
    });
  });

  it("tem uma chave por idioma publicado, mais o x-default", () => {
    const mapa = idiomasAlternativos("apostas");
    expect(Object.keys(mapa)).toHaveLength(IDIOMAS.length + 1);
    expect(mapa["x-default"]).toBe(`/${IDIOMA_PADRAO}/bets`);
  });

  it("o conjunto é auto-referente: a rota aponta para si mesma", () => {
    // Sem isto o buscador descarta o conjunto inteiro de hreflang.
    const mapa = idiomasAlternativos("historico");
    expect(Object.values(mapa)).toContain("/en/history");
  });
});

describe("metadadosDaRota", () => {
  const TEXTO = { titulo: "Apostas", descricao: "As apostas do grupo." };

  it("o canônico sai da chave e do idioma, e não de literal", async () => {
    const meta = await metadadosDaRota(
      "apostas",
      TEXTO,
      Promise.resolve({ locale: "en" })
    );
    expect(meta.alternates?.canonical).toBe("/en/bets");
  });

  it("o og:locale e a chave do hreflang falam da mesma língua", async () => {
    const meta = await metadadosDaRota(
      "apostas",
      TEXTO,
      Promise.resolve({ locale: "en" })
    );
    // Os dois saem de `TEXTO_EM`: um com hífen, como manda o BCP 47, o outro
    // com sublinhado, como manda o Open Graph. Se um deles passar a sair do
    // segmento da URL, este par deixa de casar.
    expect(meta.openGraph?.locale).toBe("pt_BR");
    expect(meta.alternates?.languages).toHaveProperty("pt-BR");
  });

  it("o título da aba é o da rota, e o template compõe o resto", async () => {
    const meta = await metadadosDaRota(
      "apostas",
      TEXTO,
      Promise.resolve({ locale: "en" })
    );
    expect(meta.title).toBe("Apostas");
    expect(meta.openGraph?.title).toBe("Apostas · GeogeTips");
  });
});
