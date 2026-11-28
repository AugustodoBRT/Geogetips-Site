import { describe, expect, it } from "vitest";
import { textoDosAvisos } from "./avisos";
import type { Trecho } from "./forma";

/**
 * A trava dos avisos sobre o estado dos dados (#127).
 *
 * O aviso de demonstração e o nome da barra de progresso foram lidos do site
 * rodando: o build da suíte usa `NEXT_PUBLIC_USE_MOCK=1`, que acende um e
 * mantém o outro no documento. O aviso de erro não — ele só aparece quando a
 * leitura falha, e o modo demonstração nunca falha —, e foi conferido letra
 * por letra contra o componente de antes.
 */

const T = textoDosAvisos();

const corrido = (partes: readonly Trecho[]) =>
  partes.map((p) => (typeof p === "string" ? p : p.forte)).join("");

describe("texto dos avisos de dados", () => {
  it("a barra de progresso tem nome para quem não a vê", () => {
    // Medido: o atributo está no documento das cinco telas de dados.
    expect(T.carregando).toBe("Carregando dados da planilha");
  });

  it("o aviso de erro diz o que falhou e oferece repetir", () => {
    expect(T.erro.titulo).toBe("Não foi possível ler a planilha");
    expect(T.erro.tentar).toBe("Tentar novamente");
    // Não se confunde com "Tentar de novo", da tela de erro: aquele recarrega
    // a tela inteira, este repete a leitura da planilha.
    expect(T.erro.tentar).not.toBe("Tentar de novo");
  });

  it("a frase de servidor fora do ar é uma só para os dois hooks", () => {
    // Eram duas cópias iguais, em `useBets.ts` e `useResumoMensal.ts`, e a
    // #127 nomeia essa duplicata na abertura. Conferida letra por letra
    // contra as duas: a suíte de tela não derruba o servidor.
    expect(T.erro.semServidor).toBe(
      "Não foi possível falar com o servidor. Verifique sua conexão."
    );
    // É a frase de quando não houve resposta; a outra é de quando houve e
    // falhou. Dizem coisas diferentes.
    expect(T.erro.semServidor).not.toBe(T.erro.titulo);
  });

  it("o aviso de demonstração sai como a tela escrevia", () => {
    // Medido nas cinco telas de dados.
    expect(corrido(T.mock())).toBe(
      "Dados de demonstração. Os números abaixo são fictícios e não refletem " +
        "resultados reais do grupo."
    );
  });

  it("o destaque do aviso de demonstração é só a abertura", () => {
    const fortes = T.mock()
      .filter((p) => typeof p !== "string")
      .map((p) => (typeof p === "string" ? p : p.forte));
    expect(fortes).toEqual(["Dados de demonstração."]);
  });
});
