import { describe, expect, it } from "vitest";
import { FACES_DA_IMAGEM, fontesDaImagem } from "./fontes";

/**
 * A regra de recurso da imagem de compartilhamento (#184).
 *
 * O que estes testes guardam é uma garantia só, e ela é a diferença entre um
 * build que termina e um que morre: **a lista nunca sai vazia.** O Satori
 * recusa lista vazia, e era assim que uma rede ruim derrubava a
 * prerenderização de `/opengraph-image`.
 *
 * Os bytes aqui são texto, e não fonte de verdade: a regra não olha dentro
 * deles, e carregar 69 KB num teste de unidade não provaria nada a mais.
 */

const RECURSO = "recurso";

describe("as fontes da imagem", () => {
  it("com as quatro buscas boas, nenhuma vira recurso", () => {
    const fontes = fontesDaImagem(["a", "b", "c", "d"], RECURSO);
    expect(fontes.map((f) => f.data)).toEqual(["a", "b", "c", "d"]);
  });

  // O caso que o #184 descreve: a rede falhou nas quatro.
  it("com as quatro falhando, a lista tem quatro entradas e todas são o recurso", () => {
    const fontes = fontesDaImagem([null, null, null, null], RECURSO);
    expect(fontes).toHaveLength(4);
    expect(fontes.every((f) => f.data === RECURSO)).toBe(true);
  });

  it("a lista nunca sai vazia, e é isso que impede o build de morrer", () => {
    // Sem entrada nenhuma também: o mapa é das faces, não das buscas.
    expect(fontesDaImagem([], RECURSO)).toHaveLength(FACES_DA_IMAGEM.length);
    expect(fontesDaImagem([null, null, null, null], RECURSO).length).toBeGreaterThan(0);
  });

  it("só a face que falhou cai no recurso", () => {
    const fontes = fontesDaImagem(["a", null, "c", null], RECURSO);
    expect(fontes.map((f) => f.data)).toEqual(["a", RECURSO, "c", RECURSO]);
  });

  it("cada face mantém nome, peso e estilo, e a posição não se mexe", () => {
    const fontes = fontesDaImagem([null, null, null, null], RECURSO);
    expect(fontes.map((f) => `${f.name} ${f.weight} ${f.style}`)).toEqual([
      "DM Serif Display 400 normal",
      "DM Serif Display 400 italic",
      "Inter 700 normal",
      "Inter 600 normal",
    ]);
  });

  // A ordem é contrato com o `Promise.all` do gerador, e o casamento é por
  // posição. Esta asserção é a metade daqui; a outra está em
  // `compartilhamento.test.ts`, que lê o código do gerador.
  it("as duas faces serif vêm antes das duas Inter", () => {
    expect(FACES_DA_IMAGEM.map((f) => f.name)).toEqual([
      "DM Serif Display",
      "DM Serif Display",
      "Inter",
      "Inter",
    ]);
  });

  it("uma entrada a mais na busca é ignorada, em vez de virar face fantasma", () => {
    // O gerador busca quatro. Se alguém acrescentar uma quinta busca e
    // esquecer a face, o certo é não desenhar nada com ela.
    expect(fontesDaImagem(["a", "b", "c", "d", "e"], RECURSO)).toHaveLength(4);
  });
});
