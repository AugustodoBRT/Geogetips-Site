import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ADM_GERAL } from "@/lib/padroes";
import {
  contagem,
  intervaloEmPalavras,
  mesEAno,
  periodoDaAba,
  rotuloDaAba,
} from "./forma";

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
 *
 * As quatro frases de `intervaloEmPalavras` vieram de `rotuloDoPeriodo`, em
 * `lib/date.ts`, no mesmo lote. Essas **aparecem** em retrato: a suíte de tela
 * passa `?de=` e `?ate=` em onze estados, e os quatro casos saem na tela. O que
 * se trava aqui é a frase em si, para a mudança não precisar do retrato para
 * ficar vermelha.
 *
 * As duas de `periodoDaAba` vieram de `trechoDaAba`, em `lib/constants.ts`, e
 * também aparecem: `?aba=TODOS` e `?aba=Agosto26` nas quatro telas que a
 * chamam, oito estados de retrato.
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

describe("intervaloEmPalavras", () => {
  it("escreve os quatro casos", () => {
    expect(intervaloEmPalavras({ tipo: "dia", dia: "14/09/2026" })).toBe(
      "dia 14/09/2026"
    );
    expect(
      intervaloEmPalavras({ tipo: "deAte", de: "01/09/2026", ate: "15/09/2026" })
    ).toBe("01/09/2026 a 15/09/2026");
    expect(intervaloEmPalavras({ tipo: "desde", de: "14/09/2026" })).toBe(
      "a partir de 14/09/2026"
    );
    expect(intervaloEmPalavras({ tipo: "ate", ate: "14/09/2026" })).toBe(
      "até 14/09/2026"
    );
  });

  it("devolve vazio sem intervalo, e isso é contrato", () => {
    // O `Recorte` de `painel.ts` tem docblock que se apoia nisto para explicar
    // por que `comIntervalo` vem separado de `intervalo`: os dois dizem a mesma
    // coisa hoje porque esta função devolve vazio exatamente no `null`.
    expect(intervaloEmPalavras(null)).toBe("");
  });

  it("nenhuma das quatro tem espaço sobrando nas pontas", () => {
    // Entram no meio de frase — "Quem mais gerou retorno a partir de
    // 24/08/2026", "(24/08/2026 a 26/08/2026)" —, então espaço na ponta
    // aparece na tela. A varredura de `painel.test.ts` não pega estas, porque
    // não olha o que vem de função.
    const todas = [
      intervaloEmPalavras({ tipo: "dia", dia: "14/09/2026" }),
      intervaloEmPalavras({ tipo: "deAte", de: "01/09/2026", ate: "15/09/2026" }),
      intervaloEmPalavras({ tipo: "desde", de: "14/09/2026" }),
      intervaloEmPalavras({ tipo: "ate", ate: "14/09/2026" }),
    ];
    for (const frase of todas) expect(frase).toBe(frase.trim());
  });
});

describe("periodoDaAba", () => {
  it("escreve os dois casos", () => {
    expect(periodoDaAba({ tipo: "todas" })).toEqual({
      prefixo: "de",
      nome: "todos os meses",
    });
    expect(periodoDaAba({ tipo: "mes", nome: "Agosto26" })).toEqual({
      prefixo: "de",
      nome: "Agosto26",
    });
  });

  it("o nome do mês sai igual ao que entrou", () => {
    // É o nome da aba da planilha, montado pelos doze capitalizados de
    // `lib/constants.ts`. Esta função não o traduz nem o reescreve: traduzir
    // faria o site pedir uma aba que não existe.
    for (const nome of ["Janeiro26", "Agosto26", "Dezembro27"]) {
      expect(periodoDaAba({ tipo: "mes", nome })).toEqual({ prefixo: "de", nome });
    }
  });

  it("as duas partes entram em frase sem espaço sobrando", () => {
    // Os quinze lugares dos quatro dicionários escrevem
    // `${p.prefixo} ${p.nome}`, e emendam o espaço eles mesmos. Espaço aqui
    // sairia dobrado na tela.
    for (const aba of [{ tipo: "todas" }, { tipo: "mes", nome: "Agosto26" }] as const) {
      const p = periodoDaAba(aba);
      expect(p.prefixo).toBe(p.prefixo.trim());
      expect(p.nome).toBe(p.nome.trim());
    }
  });
});

describe("rotuloDaAba", () => {
  it("chama a visão agregada de Geral, e o mês pelo nome dele", () => {
    expect(rotuloDaAba({ tipo: "todas" })).toBe("Geral");
    expect(rotuloDaAba({ tipo: "mes", nome: "Setembro26" })).toBe("Setembro26");
  });

  it("o nome do mês sai igual ao que entrou", () => {
    // Mesma fronteira de `periodoDaAba`: é nome de aba da planilha.
    for (const nome of ["Janeiro26", "Agosto26", "Dezembro27"]) {
      expect(rotuloDaAba({ tipo: "mes", nome })).toBe(nome);
    }
  });
});

/**
 * A trava do homógrafo, que é o pior defeito pequeno que a #151 mapeou.
 *
 * "Geral" é duas coisas sem relação nenhuma:
 *
 * - aqui, o rótulo da aba agregada — **texto de tela, que se traduz**;
 * - em `lib/padroes.ts`, o `ADM_GERAL`: o adm que a planilha não informou,
 *   que `/apostas` **compara** para esconder o selo — e que não se traduz.
 *
 * Unificar as duas por parecerem iguais faz o selo do adm aparecer sempre,
 * sem erro e sem teste vermelho. O que impede isso é não haver caminho entre
 * os dois arquivos, e é isso que se confere aqui — do mesmo jeito que
 * `lib/padroes.test.ts` confere a cerca do outro lado.
 */
/** Sem comentário: os docblocks citam de propósito o que o código não pode ter. */
function codigoSemComentario(caminho: string): string {
  return readFileSync(caminho, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");
}

describe("o homógrafo de Geral", () => {
  it("a camada de texto não importa sentinela nenhuma de `padroes.ts`", () => {
    const codigo = codigoSemComentario("src/texto/forma.ts");
    expect(codigo).not.toMatch(/from ["'].*padroes["']/);
    expect(codigo).not.toContain("ADM_GERAL");
  });

  it("o rótulo é igual à sentinela hoje, e isso é coincidência registrada", () => {
    // Se alguém traduzir o rótulo, este teste fica vermelho e lembra de **não**
    // traduzir o `ADM_GERAL` junto. É o aviso, não a proibição: o rótulo pode
    // mudar, a sentinela não.
    expect(rotuloDaAba({ tipo: "todas" })).toBe("Geral");
    expect(ADM_GERAL).toBe("Geral");
  });
});
