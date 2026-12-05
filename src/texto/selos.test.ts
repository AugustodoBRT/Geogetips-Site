import { describe, expect, it } from "vitest";
import { type EsporteDoSelo, textoDosSelos } from "./selos";

/**
 * A trava dos dois selos (#127).
 *
 * Três rótulos foram lidos do site rodando, antes da extração — Futebol,
 * Basquete e Tênis, os três esportes que o mock tem. Os outros oito não
 * aparecem em tela nenhuma com esse dado, e foram conferidos letra por letra
 * contra o catálogo de antes, com `git show main:`.
 *
 * A #218 virou os onze rótulos para inglês: o que este arquivo prende agora é
 * o rótulo traduzido, e o retrato em português fica no histórico.
 *
 * A frase da casa não cadastrada é medida: o mock aposta na BetPix365, que não
 * está no registro, então o retrato a pegou em todas as telas de dados.
 */

const T = textoDosSelos();

describe("texto dos selos", () => {
  it("os três esportes do mock saem no rótulo em inglês", () => {
    // A planilha continua escrevendo "Futebol", "NBA" e "Tênis" — isso é dado,
    // e é o padrão de busca que casa. O que sai em tela é o rótulo.
    expect(T.esportes.futebol).toBe("Football");
    expect(T.esportes.basquete).toBe("Basketball");
    expect(T.esportes.tenis).toBe("Tennis");
  });

  it("os outros oito rótulos do catálogo, que a suíte de tela não alcança", () => {
    // Nenhum aparece com o dado do mock. NFL, NHL e MLB são sigla e ficam; a
    // sigla "MMA" e o "eSports" já eram inglês. Quatro viraram palavra
    // inglesa: Turfe, "Luta", Vôlei e Fórmula 1 — esta última só perdeu o
    // acento.
    expect(T.esportes.turfe).toBe("Horse Racing");
    expect(T.esportes.nfl).toBe("NFL");
    expect(T.esportes.esports).toBe("eSports");
    expect(T.esportes.luta).toBe("MMA / Fighting");
    expect(T.esportes.volei).toBe("Volleyball");
    expect(T.esportes.nhl).toBe("NHL");
    expect(T.esportes.mlb).toBe("MLB");
    expect(T.esportes.formula1).toBe("Formula 1");
  });

  it("o catálogo tem onze rótulos, e são estas onze chaves", () => {
    // A trava de verdade é o tipo: `satisfies Record<EsporteDoSelo, string>`
    // no dicionário e `chave: EsporteDoSelo` em cada regra do componente, que
    // juntos não deixam uma regra ficar sem rótulo. Esta lista pega o outro
    // lado — rótulo que sobrou de uma regra apagada, que o tipo não vê.
    const chaves: EsporteDoSelo[] = [
      "turfe",
      "nfl",
      "futebol",
      "basquete",
      "tenis",
      "esports",
      "luta",
      "volei",
      "nhl",
      "mlb",
      "formula1",
    ];
    expect(Object.keys(T.esportes).sort()).toEqual([...chaves].sort());
  });

  it("a casa fora do registro leva o nome cru e o aviso", () => {
    // Medido: o mock aposta na BetPix365, que não está no registro.
    expect(T.casaNaoCadastrada("BetPix365")).toBe(
      "BetPix365 — bookmaker not yet registered"
    );
    // O nome entra como veio da planilha, inclusive com grafia estranha e em
    // português: é dado, e é o que deixa evidente que falta cadastrar.
    expect(T.casaNaoCadastrada("casa nova")).toBe(
      "casa nova — bookmaker not yet registered"
    );
  });

  it("o travessão do aviso é travessão, e não hífen", () => {
    // Um hífen aqui passaria despercebido na revisão e mudaria a tela.
    expect(T.casaNaoCadastrada("X")).toContain(" — ");
    expect(T.casaNaoCadastrada("X")).not.toContain(" - ");
  });

  it("nenhuma entrada de texto começa ou termina com espaço", () => {
    const sobrando: string[] = [];
    const varrer = (valor: unknown, caminho: string) => {
      if (typeof valor === "string") {
        if (valor !== valor.trim()) sobrando.push(`${caminho}: ${JSON.stringify(valor)}`);
      } else if (Array.isArray(valor)) {
        for (const [i, v] of valor.entries()) varrer(v, `${caminho}[${i}]`);
      } else if (valor && typeof valor === "object") {
        for (const [k, v] of Object.entries(valor)) varrer(v, `${caminho}.${k}`);
      }
    };
    varrer(T, "selos");
    expect(sobrando).toEqual([]);
  });
});
