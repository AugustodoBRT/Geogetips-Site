import { describe, expect, it } from "vitest";
import { textoDoErro } from "./erro";

/**
 * A trava da tela de erro (#127).
 *
 * Esta é a única seção do dicionário em que **nada** foi medido na tela
 * rodando: `error.tsx` só aparece quando um componente lança durante o
 * desenho, e não há rota que leve até lá. As cinco frases foram conferidas
 * letra por letra contra o componente de antes, com `git show main:`.
 */

const T = textoDoErro();

describe("texto da tela de erro", () => {
  it("o selo e o título dizem o que houve", () => {
    expect(T.selo).toBe("Algo deu errado");
    expect(T.titulo).toBe("Esta tela não carregou.");
  });

  it("a frase do meio promete que os números sobreviveram", () => {
    // É o motivo desta tela existir em vez da mensagem padrão do Next, em
    // inglês: num site que vive de não esconder nada, a falha também precisa
    // ser dita com clareza.
    expect(T.texto).toBe(
      "Foi um problema do site, não dos números: eles continuam todos na planilha, " +
        "do jeito que o bot registrou. Tentar de novo costuma resolver."
    );
    expect(T.texto).toContain("na planilha");
  });

  it("os dois caminhos de volta são distintos", () => {
    expect(T.tentar).toBe("Tentar de novo");
    expect(T.inicio).toBe("Voltar para o início");
    // "Tentar de novo" recarrega a tela; "Tentar novamente", em `avisos.ts`,
    // repete a leitura da planilha. Frases parecidas, botões diferentes.
    expect(T.tentar).not.toBe("Tentar novamente");
  });

  it("nenhuma entrada de texto começa ou termina com espaço", () => {
    const sobrando: string[] = [];
    for (const [k, v] of Object.entries(T)) {
      if (typeof v === "string" && v !== v.trim()) sobrando.push(k);
    }
    expect(sobrando).toEqual([]);
  });
});
