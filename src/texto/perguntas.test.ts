import { describe, expect, it } from "vitest";
import { TELEGRAM_URL } from "@/lib/constants";
import { METODO, ORDEM_DO_FAQ, PERGUNTAS, valoresDaUnidade } from "@/lib/perguntas";
import { textoDosControles } from "./controles";
import { textoDoPainel } from "./painel";
import { textoDasPerguntas } from "./perguntas";

/**
 * A trava do texto da tela de perguntas.
 *
 * Quatro frases da moldura vieram do componente na #127, lidas da página de perguntas
 * rodando. As **onze** do PR 7a da #151 — nomes curtos e rótulos de link — e as
 * **quarenta e quatro** do 7b — dezessete perguntas e vinte e sete respostas —
 * vieram de `src/lib/perguntas.ts`, e foram conferidas contra o retrato de dois
 * estados: a página como ela abre, e a página com as onze sanfonas abertas, que
 * é onde as respostas das perguntas gerais aparecem.
 *
 * O retrato mediu também o **JSON-LD**, que é a segunda saída deste texto. As
 * seis perguntas do método não chegam à tela: existem para o `name` do
 * `FAQPage`. Sem medir o `<head>`, metade do 7b não teria prova.
 */

const T = textoDasPerguntas();
const C = T.conteudo(valoresDaUnidade());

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
    // O conteúdo é função, e a varredura acima não entra em função nenhuma.
    // Sem esta linha as quarenta e quatro escapariam da conferência.
    varrer(C, "perguntas.conteudo");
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
    expect(Object.keys(T.termos).sort()).toEqual([...METODO].sort());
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
    const usadas = PERGUNTAS.map((p) => p.acao?.id).filter((id) => id !== undefined);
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
    const ajuda = PERGUNTAS.find((p) => p.acao?.id === "ajuda");
    expect(T.acoes.ajuda).toBe("Jogadores Anônimos");
    expect(ajuda?.acao?.href).toBe("https://jogadoresanonimos.com.br");
  });
});

describe("as dezessete perguntas", () => {
  it("há uma entrada para cada âncora do catálogo, e nenhuma sobrando", () => {
    // O `satisfies Record<IdDoFaq, TextoDaPergunta>` cobra isto no `tsc`. Aqui
    // a conferência é contra as duas listas de verdade, que é o que a tela
    // percorre e o que o JSON-LD publica.
    expect(Object.keys(C).sort()).toEqual([...ORDEM_DO_FAQ].sort());
    expect(ORDEM_DO_FAQ).toHaveLength(17);
  });

  it("toda pergunta é pergunta, e toda resposta tem pelo menos um parágrafo", () => {
    for (const id of ORDEM_DO_FAQ) {
      expect(C[id].pergunta.endsWith("?"), `${id}: ${C[id].pergunta}`).toBe(true);
      expect(C[id].resposta.length).toBeGreaterThan(0);
    }
  });

  it("são vinte e sete parágrafos de resposta", () => {
    const total = ORDEM_DO_FAQ.reduce((soma, id) => soma + C[id].resposta.length, 0);
    expect(total).toBe(27);
  });

  // As seis perguntas do método não chegam à tela: o cartão escreve o nome
  // curto no `<dt>`. Elas existem para o `name` do JSON-LD, e é a única coisa
  // neste arquivo que nenhuma captura de tela mostraria.
  it("os seis termos do método têm a pergunta inteira, para o JSON-LD", () => {
    expect(C.lucro.pergunta).toBe("Como o lucro é calculado?");
    expect(C.unidade.pergunta).toBe("Quanto vale uma unidade?");
    expect(C.roi.pergunta).toBe("Como o ROI é calculado?");
    expect(C["taxa-de-acerto"].pergunta).toBe("Como a taxa de acerto é calculada?");
    expect(C["maior-queda"].pergunta).toBe("O que é a maior queda?");
    expect(C["void-e-pendente"].pergunta).toBe("O que são apostas void e pendentes?");
  });
});

describe("o que as respostas do método prometem sobre as contas", () => {
  // O texto repete a conta de stats.ts. Se a conta mudar e o texto não, a
  // página passa a explicar um número que o site não calcula mais.
  it("descreve o ROI e a taxa de acerto do jeito que o site calcula", () => {
    expect(C.roi.resposta.join(" ")).toContain("anuladas e as pendentes");
    expect(C["taxa-de-acerto"].resposta.join(" ")).toContain(
      "Voids e pendentes ficam de fora"
    );
  });
});

describe("as frases que a biblioteca ainda alimenta", () => {
  /**
   * Os valores entram pelo acessador, e não como literal, por um motivo
   * invisível: `formatarReais` escreve "R$ 100,00" com **espaço inquebrável**
   * (U+00A0) depois do "R$", porque é o que o `Intl` do `pt-BR` produz. Um
   * literal digitado à mão leva espaço comum e nunca bate — e o diff da falha
   * mostra as duas frases iguais, letra por letra.
   *
   * A ordem dos buracos continua escrita aqui, e é o que estes dois provam. Os
   * valores em si estão presos em `src/lib/perguntas.test.ts`.
   */
  const v = valoresDaUnidade();

  it("a resposta da unidade escreve os quatro valores que recebeu", () => {
    expect(C.unidade.resposta[0]).toBe(
      `Uma unidade (1u) vale ${v.uma}, então o valor em reais é o número de ` +
        `unidades multiplicado por ${v.fator}: uma aposta de ${v.aposta.unidades}u ` +
        `é de ${v.aposta.reais}, e um lucro de ${v.lucro.unidades}u é de ` +
        `${v.lucro.reais}.`
    );
  });

  it("a resposta das travas cita a base pelo mesmo valor", () => {
    expect(C.travas.resposta[0]).toBe(
      "O bot lê o limite informado em cada entrada e sinaliza quando a casa " +
        `aceita menos do que a unidade recomendada (base 1u = ${v.uma}).`
    );
  });

  // Quatro buracos na mesma frase, e trocá-los de lugar não mudaria nada que o
  // `tsc` possa ver: são todos `string`. Montar a frase com outros valores é o
  // que prova que cada buraco está ligado ao campo certo.
  it("cada buraco da frase está ligado ao campo certo", () => {
    const outro = T.conteudo({
      uma: "R$ 1,00",
      fator: "1",
      aposta: { unidades: "7", reais: "R$ 7,00" },
      lucro: { unidades: "1,50", reais: "R$ 1,50" },
    });
    expect(outro.unidade.resposta[0]).toBe(
      "Uma unidade (1u) vale R$ 1,00, então o valor em reais é o número de " +
        "unidades multiplicado por 1: uma aposta de 7u é de R$ 7,00, e um lucro " +
        "de 1,50u é de R$ 1,50."
    );
    expect(outro.travas.resposta[0]).toContain("(base 1u = R$ 1,00)");
  });
});

describe("as três citações de texto que mora em outro dicionário", () => {
  // Não se montam a partir da outra entrada: são citações dentro de prosa, e a
  // gramática em volta muda com o idioma. O que não pode é um lado mudar
  // sozinho — então cada par fica preso aqui, como o par dos Jogadores
  // Anônimos.
  it("a unidade e a banca citam o quadro pelo título que ele tem de verdade", () => {
    const titulo = textoDosControles().unidade.titulo;
    expect(C.unidade.resposta[1]).toContain(`“${titulo}”`);
    expect(C.banca.resposta[0]).toContain(`“${titulo}”`);
  });

  it("a atualização cita o selo pelo rótulo que ele tem de verdade", () => {
    expect(C.atualizacao.resposta[1]).toContain(`“${textoDoPainel().selo.rotulo}”`);
  });

  it("o como-entrar cita o canal pelo endereço que o site usa", () => {
    const apelido = `@${TELEGRAM_URL.split("/").pop()}`;
    expect(apelido).toBe("@vemproGeogeTips");
    expect(C["como-entrar"].resposta[0]).toContain(apelido);
  });
});

describe("a conformidade do que o FAQ afirma", () => {
  const tudo = ORDEM_DO_FAQ.flatMap((id) => C[id].resposta)
    .join(" ")
    .toLowerCase();

  it("não afirma que o grupo não tem canal pago", () => {
    // Controle positivo, antes da negação: o que vem abaixo é uma regex em
    // português, e regex em português para de casar quando o texto vira outra
    // língua. Sem esta linha, a tradução do FAQ deixaria a guarda verde
    // protegendo nada — ela não falharia, emudeceria, que é pior.
    //
    // "não" é o próprio primeiro token da regex guardada: se ele sumir do
    // texto, a negação abaixo é vazia por construção. Então esta asserção
    // vermelha é exatamente o aviso de que a de baixo parou de significar algo,
    // e obriga quem traduzir a reescrever as duas juntas.
    expect(tudo).toMatch(/\bnão\b/);

    expect(tudo).not.toMatch(/não (existe|há|temos) (grupo|canal) pago/);
  });

  // As três frases de risco do rodapé, do FAQ e da calculadora não têm nada que
  // as mantenha em sincronia (#130). O que este teste prende é a presença: a
  // tradução não pode perder o aviso no caminho.
  it("mantém o aviso de risco e o caminho de ajuda", () => {
    expect(tudo).toContain("risco de perda financeira");
    expect(tudo).toContain("188");
    expect(tudo).toContain("18 anos");
  });
});
