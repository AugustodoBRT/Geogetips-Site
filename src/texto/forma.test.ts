import { describe, expect, it } from "vitest";
import { contagem, mesEAno } from "./forma";

/**
 * A trava dos primitivos da camada de texto.
 *
 * Os doze nomes de mês vieram de `lib/periodo.ts` e `lib/calendario.ts` na
 * #151, onde eram duas listas idênticas. **Onze deles não aparecem em retrato
 * nenhum**: o mock tem um mês só, agosto de 2026, e é o único que a suíte de
 * tela alcança — nas três posições em que ele sai (o cabeçalho do calendário, a
 * legenda da tabela e a frase do total) mais a frase da home. Os outros onze
 * foram conferidos letra por letra contra as duas listas de antes, com
 * `git show main:`, e ficam travados aqui.
 *
 * `contagem` já era travada de dentro das seções que a usam; ganhou teste
 * próprio junto, porque é o outro primitivo de texto do arquivo.
 */

describe("mesEAno", () => {
  it("escreve os doze meses em minúscula, com o ano", () => {
    expect(mesEAno({ ano: 2026, mes: 1 })).toBe("janeiro de 2026");
    expect(mesEAno({ ano: 2026, mes: 2 })).toBe("fevereiro de 2026");
    expect(mesEAno({ ano: 2026, mes: 3 })).toBe("março de 2026");
    expect(mesEAno({ ano: 2026, mes: 4 })).toBe("abril de 2026");
    expect(mesEAno({ ano: 2026, mes: 5 })).toBe("maio de 2026");
    expect(mesEAno({ ano: 2026, mes: 6 })).toBe("junho de 2026");
    expect(mesEAno({ ano: 2026, mes: 7 })).toBe("julho de 2026");
    expect(mesEAno({ ano: 2026, mes: 8 })).toBe("agosto de 2026");
    expect(mesEAno({ ano: 2026, mes: 9 })).toBe("setembro de 2026");
    expect(mesEAno({ ano: 2026, mes: 10 })).toBe("outubro de 2026");
    expect(mesEAno({ ano: 2026, mes: 11 })).toBe("novembro de 2026");
    expect(mesEAno({ ano: 2026, mes: 12 })).toBe("dezembro de 2026");
  });

  it("nenhum dos doze vem capitalizado", () => {
    // A maiúscula do cabeçalho do calendário é do CSS
    // (`first-letter:uppercase`), e as outras três posições são meio de frase.
    // Capitalizar aqui duplicaria a maiúscula lá e estragaria as frases.
    for (let mes = 1; mes <= 12; mes++) {
      const frase = mesEAno({ ano: 2026, mes });
      expect(frase[0]).toBe(frase[0].toLowerCase());
    }
  });

  it("os doze nomes são distintos, e só março tem acento", () => {
    const nomes = Array.from({ length: 12 }, (_, i) =>
      mesEAno({ ano: 2026, mes: i + 1 }).replace(" de 2026", "")
    );
    expect(new Set(nomes).size).toBe(12);
    expect(nomes.filter((n) => /[À-ÿ]/.test(n))).toEqual(["março"]);
  });

  it("o ano entra cru, sem separador de milhar", () => {
    // `formatarInteiro(2026)` devolveria "2.026". Ano não é contagem.
    expect(mesEAno({ ano: 2026, mes: 8 })).toContain("2026");
    expect(mesEAno({ ano: 2026, mes: 8 })).not.toContain(".");
  });
});

describe("contagem", () => {
  it("usa o singular só no um", () => {
    expect(contagem(1, "mês", "meses")).toBe("1 mês");
    expect(contagem(2, "mês", "meses")).toBe("2 meses");
  });

  it("zero vem no plural, e isso é de propósito", () => {
    // `Intl.PluralRules("pt-BR").select(0)` devolve "one". O site escreve
    // "0 apostas", e esta função congela isso — ver o docblock de `forma.ts`.
    expect(contagem(0, "aposta", "apostas")).toBe("0 apostas");
  });

  it("acima de mil, o número vem com separador de milhar", () => {
    expect(contagem(7500, "aposta", "apostas")).toBe("7.500 apostas");
  });
});
