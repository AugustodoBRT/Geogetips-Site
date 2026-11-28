import { describe, expect, it } from "vitest";
import { textoDoCompartilhamento } from "./compartilhamento";

/**
 * A trava da imagem de compartilhamento (#127).
 *
 * O `alt` foi medido: o Next o publica em `og:image:alt`, e o retrato o leu do
 * `<head>` das seis telas. Os outros quatro são desenhados **em pixel** pelo
 * Satori — não há texto no documento para ler —, e a prova de que não mudaram
 * é outra: o PNG saiu byte a byte igual antes e depois, 44 478 bytes com o
 * mesmo resumo SHA-256.
 */

const T = textoDoCompartilhamento();

describe("texto da imagem de compartilhamento", () => {
  it("o texto alternativo é o que vai ao og:image:alt", () => {
    expect(T.alt).toBe("GeogeTips — análise e resultados de apostas esportivas");
  });

  it("o rodapé resume o site numa frase", () => {
    expect(T.rodape).toBe(
      "Registro, análise e controle de banca — em dados, não achismo."
    );
  });

  it("os rótulos das métricas vêm em caixa alta de verdade", () => {
    // E não por CSS, como os equivalentes do Painel: no desenho da imagem não
    // há `text-transform` em que confiar, então a caixa é do texto. Quem
    // traduzir precisa manter isso.
    expect(T.metricas.apostas).toBe("APOSTAS");
    expect(T.metricas.acerto).toBe("TAXA DE ACERTO");
    expect(T.metricas.resultado).toBe("RESULTADO");
    for (const rotulo of Object.values(T.metricas)) {
      expect(rotulo).toBe(rotulo.toUpperCase());
    }
  });

  it("os dois travessões são travessão, e não hífen", () => {
    // O recorte da fonte é feito a partir destas entradas: um hífen aqui
    // entraria no pedido ao Google e o travessão sairia sem desenho.
    expect(T.alt).toContain("—");
    expect(T.rodape).toContain("—");
  });
});
