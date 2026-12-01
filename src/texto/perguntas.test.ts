import { describe, expect, it } from "vitest";
import { METODO, PERGUNTAS } from "@/lib/perguntas";
import { textoDasPerguntas } from "./perguntas";

/**
 * A trava da moldura da tela de perguntas (#127).
 *
 * As quatro frases foram lidas do `/perguntas` rodando, antes da extração.
 *
 * As onze da #151 — os seis nomes curtos do método e os cinco rótulos de link
 * — foram conferidas contra o retrato de dois estados: a página fechada, que
 * mostra os seis `<dt>`, e a página com as onze sanfonas abertas, que é onde os
 * cinco links aparecem. Medir só a página fechada deixaria os cinco de fora.
 *
 * As **perguntas** e as **respostas** não estão nesta seção: moram em
 * `src/lib/perguntas.ts`, porque saem também no JSON-LD de `FAQPage`. São o PR
 * 7b da #151.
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

describe("os nomes curtos do método", () => {
  it("os seis saem como a tela escrevia", () => {
    expect(T.termos.lucro).toBe("Lucro");
    expect(T.termos.unidade).toBe("Unidade");
    expect(T.termos.roi).toBe("ROI");
    expect(T.termos["taxa-de-acerto"]).toBe("Taxa de acerto");
    expect(T.termos["maior-queda"]).toBe("Maior queda");
    expect(T.termos["void-e-pendente"]).toBe("Void e pendente");
  });

  it("há um nome para cada termo do método, e nenhum sobrando", () => {
    // O `satisfies Record<IdDoTermo, string>` já cobra isto no `tsc`; aqui a
    // conferência é contra o catálogo de verdade, que é quem a tela percorre.
    expect(Object.keys(T.termos).sort()).toEqual(METODO.map((t) => t.id).sort());
  });

  it("só o ROI vem em caixa alta, porque é sigla", () => {
    // O `<dt>` não tem `text-transform` nenhum: a caixa é do texto. As outras
    // cinco são capitalizadas só na primeira letra.
    const emCaixaAlta = Object.values(T.termos).filter((n) => n === n.toUpperCase());
    expect(emCaixaAlta).toEqual(["ROI"]);
  });
});

describe("os rótulos dos links de resposta", () => {
  it("os cinco saem como a tela escrevia", () => {
    expect(T.acoes.planilha).toBe("Abrir a planilha pública");
    expect(T.acoes.feed).toBe("Ir para o feed de Apostas");
    expect(T.acoes.adms).toBe("Ver os adms");
    expect(T.acoes.telegram).toBe("Abrir o canal no Telegram");
    expect(T.acoes.ajuda).toBe("Jogadores Anônimos");
  });

  it("há um rótulo para cada ação que o catálogo usa, e nenhum sobrando", () => {
    const usadas = [...METODO, ...PERGUNTAS]
      .map((p) => p.acao?.id)
      .filter((id) => id !== undefined);
    expect(Object.keys(T.acoes).sort()).toEqual([...new Set(usadas)].sort());
  });

  it("o par do link de ajuda muda junto: rótulo e destino", () => {
    // "Jogadores Anônimos" é uma organização **brasileira**, e o destino é
    // brasileiro. Traduzir o rótulo sozinho manda quem está pedindo ajuda para
    // um site noutro idioma, e nada no código reclamaria.
    //
    // Este teste fica vermelho se qualquer um dos dois mudar, para a mudança
    // passar por quem decide os dois. Não é proibição — é o aviso de que o par
    // existe, do mesmo jeito que `selos.ts` trata o "Futebol" sentinela.
    const ajuda = [...METODO, ...PERGUNTAS].find((p) => p.acao?.id === "ajuda");
    expect(T.acoes.ajuda).toBe("Jogadores Anônimos");
    expect(ajuda?.acao?.href).toBe("https://jogadoresanonimos.com.br");
  });
});
