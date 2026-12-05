import { describe, expect, it } from "vitest";
import { IDIOMA_PADRAO, IDIOMAS } from "./caminhos";
import { idiomasAlternativos, metadadosDaRota } from "./metadados";

/**
 * O que estes testes seguram é o **argumento central da #128**: a chave do
 * `hreflang`, o `og:locale` e o `lang` do `<html>` dizem a língua do *texto*,
 * e o segmento da URL diz qual *edição* é a página. São perguntas diferentes,
 * e a tabela `TEXTO_EM` de `caminhos.ts` é o único lugar onde a resposta de
 * cada uma está escrita.
 *
 * Os valores esperados são **datilografados**, e não montados com `caminho()`
 * nem com `textoEm()`: um teste que recalcula com a mesma função passa até
 * quando a função está errada.
 *
 * ## Estes testes já cobraram uma vez, e foi o serviço deles
 *
 * Escritos na #219 com `pt-BR`/`pt_BR`, porque era o que o site servia: a rota
 * `/en` existia e o dicionário ainda estava em português. O docblock deles
 * dizia que a #218 os deixaria vermelhos, pedindo `en`/`en_US` — e foi o que
 * aconteceu. A lista de linhas trocadas abaixo é a lista do que a tradução
 * tinha de acertar junto, e nenhum item dela dependeu de alguém se lembrar.
 */
describe("idiomasAlternativos", () => {
  it("a chave é a língua do texto, e não o segmento da URL", () => {
    expect(idiomasAlternativos("home")).toEqual({
      en: "/en",
      "x-default": "/en",
    });
  });

  it("vale para rota interna, com o slug em inglês", () => {
    expect(idiomasAlternativos("painel")).toEqual({
      en: "/en/dashboard",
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
  const TEXTO = { titulo: "Bets", descricao: "Every bet the group has sent." };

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
    expect(meta.openGraph?.locale).toBe("en_US");
    expect(meta.alternates?.languages).toHaveProperty("en");
  });

  it("o título da aba é o da rota, e o template compõe o resto", async () => {
    const meta = await metadadosDaRota(
      "apostas",
      TEXTO,
      Promise.resolve({ locale: "en" })
    );
    expect(meta.title).toBe("Bets");
    expect(meta.openGraph?.title).toBe("Bets · GeogeTips");
  });
});
