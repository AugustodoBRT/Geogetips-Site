import { describe, expect, it } from "vitest";
import { textoDasPerguntas } from "./perguntas";

/**
 * A trava da moldura da tela de perguntas (#127).
 *
 * As quatro frases foram lidas do `/perguntas` rodando, antes da extração.
 *
 * O conteúdo — perguntas, respostas e termos do método — não está nesta
 * seção: mora em `src/lib/perguntas.ts`, porque sai também no JSON-LD de
 * `FAQPage`. É da #151.
 */

const T = textoDasPerguntas();

describe("texto da tela de perguntas", () => {
  it("a abertura diz de onde vêm as respostas", () => {
    expect(T.descricao).toBe(
      "Como cada número do site é calculado, e o que costumam perguntar antes de " +
        "entrar no grupo. Tudo sai da planilha pública, que continua aberta para " +
        "conferência."
    );
  });

  it("as duas seções têm título, e a primeira tem subtítulo", () => {
    expect(T.metodo.titulo).toBe("Como os números são calculados");
    expect(T.metodo.descricao).toBe(
      "As mesmas contas que a planilha faz, para os números baterem linha a linha."
    );
    expect(T.grupo.titulo).toBe("Sobre o grupo");
  });

  it("nenhuma entrada de texto começa ou termina com espaço", () => {
    const sobrando: string[] = [];
    const varrer = (valor: unknown, caminho: string) => {
      if (typeof valor === "string") {
        if (valor !== valor.trim()) sobrando.push(`${caminho}: ${JSON.stringify(valor)}`);
      } else if (valor && typeof valor === "object") {
        for (const [k, v] of Object.entries(valor)) varrer(v, `${caminho}.${k}`);
      }
    };
    varrer(T, "perguntas");
    expect(sobrando).toEqual([]);
  });
});
