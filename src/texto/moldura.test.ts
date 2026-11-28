import { describe, expect, it } from "vitest";
import { textoDaMoldura } from "./moldura";
import type { Trecho } from "./forma";

/**
 * A trava da moldura (#127).
 *
 * O menu e o rodapé aparecem em toda tela, e o leitor de tela depende dos
 * rótulos de navegação — que ninguém vê e nenhuma conferência visual cobre.
 */

const T = textoDaMoldura();

const corrido = (partes: readonly Trecho[]) =>
  partes.map((p) => (typeof p === "string" ? p : p.forte)).join("");

describe("texto da moldura", () => {
  it("os nomes curtos são os que já estavam no menu e no rodapé", () => {
    expect(T.rotas.home).toBe("Início");
    expect(T.rotas.painel).toBe("Painel");
    expect(T.rotas.apostas).toBe("Apostas");
    expect(T.rotas.historico).toBe("Histórico");
    expect(T.rotas.adms).toBe("Adms");
    expect(T.rotas.estatisticas).toBe("Estatísticas");
  });

  it("perguntas tem um nome curto só, e é FAQ", () => {
    // Era a única rota com dois: "FAQ" no menu e "Perguntas frequentes" no
    // rodapé e no 404. Decisão de 24/11/2026.
    expect(T.rotas.perguntas).toBe("FAQ");
  });

  it("nenhuma rota tem dois nomes curtos", () => {
    // A forma do registro é o que impede a divergência de voltar: cada rota
    // tem uma string, não um objeto com variantes. Se alguém precisar de uma
    // segunda grafia, esbarra aqui antes de ela chegar à tela.
    for (const [rota, nome] of Object.entries(T.rotas)) {
      expect(typeof nome, `${rota} deixou de ser um nome só`).toBe("string");
    }
  });

  it("os rótulos de navegação são os que o e2e cobra pelo papel", () => {
    expect(T.navegacao.principal).toBe("Navegação principal");
    expect(T.navegacao.menu).toBe("Menu");
    expect(T.navegacao.abrir).toBe("Abrir menu");
    expect(T.navegacao.fechar).toBe("Fechar menu");
    expect(T.pularParaConteudo).toBe("Pular para o conteúdo");
  });

  it("abrir e fechar não podem ser o mesmo texto", () => {
    // O botão troca de rótulo conforme o menu está aberto ou fechado. Se os
    // dois virassem a mesma frase, quem ouve a tela perderia a única pista de
    // que o clique fez alguma coisa — e nenhum teste de tela acusaria.
    expect(T.navegacao.abrir).not.toBe(T.navegacao.fechar);
  });

  it("nenhuma entrada está vazia", () => {
    let folhas = 0;
    const andar = (valor: unknown, caminho: string) => {
      if (typeof valor === "string") {
        folhas += 1;
        expect(valor.length, `${caminho} está vazia`).toBeGreaterThan(0);
        return;
      }
      for (const [chave, dentro] of Object.entries(valor as object)) {
        andar(dentro, `${caminho}.${chave}`);
      }
    };
    andar(T, "moldura");
    expect(folhas).toBeGreaterThan(10);
  });
  it("o botão de tema não muda de rótulo com o tema", () => {
    // Medido nas seis telas do retrato. O rótulo é fixo e quem diz a posição
    // é o `aria-pressed`: alternando, o leitor de tela anunciaria a posição
    // duas vezes e com palavras que se contradizem.
    expect(T.tema.rotulo).toBe("Tema escuro");
    expect(T.tema.titulo).toBe("Alternar entre tema claro e escuro");
  });

  it("as quatro frases sobre a planilha são quatro, e não uma", () => {
    // Três estão na camada de texto e dizem promessas de tamanhos
    // diferentes. Se um dia virarem a mesma, que seja por decisão.
    expect(T.planilha).toBe("Conferir linha a linha na planilha");
    expect(T.rodape.planilha).toBe("Planilha pública");
    expect(T.planilha).not.toBe(T.rodape.planilha);
  });

  it("o rodapé diz a idade mínima, o risco e para onde ligar", () => {
    expect(T.rodape.aria).toBe("Rodapé");
    expect(T.rodape.selo18).toBe("18+");
    expect(corrido(T.rodape.responsavel())).toBe(
      "Proibido para menores de 18 anos. Apostas envolvem risco de perda " +
        "financeira. Aposte apenas o que você pode perder e nunca para recuperar " +
        "prejuízos."
    );
    expect(corrido(T.rodape.ajuda())).toBe(
      "Se o jogo deixou de ser diversão, procure ajuda: Jogadores Anônimos · CVV 188."
    );
  });

  it("a frase que separa o site de uma casa de apostas continua inteira", () => {
    // É o enquadramento legal do site. Perder qualquer das três negações
    // muda o que ele afirma ser.
    expect(T.rodape.naoSomos).toBe(
      "O GeogeTips é uma ferramenta de registro e análise de resultados. Não somos " +
        "casa de apostas, não intermediamos apostas e não garantimos retorno. " +
        "Desempenho passado não indica resultado futuro."
    );
    expect(T.rodape.naoSomos).toContain("Não somos casa de apostas");
    expect(T.rodape.naoSomos).toContain("não intermediamos apostas");
    expect(T.rodape.naoSomos).toContain("não garantimos retorno");
  });

  it("o trecho marcado de cada frase do rodapé é o que a tela desenha à parte", () => {
    const marcado = (partes: readonly Trecho[]) =>
      partes
        .filter((p) => typeof p !== "string")
        .map((p) => (p as { forte: string }).forte);
    expect(marcado(T.rodape.responsavel())).toEqual([
      "Proibido para menores de 18 anos.",
    ]);
    // Este vira o link da entidade, e vem no meio da frase de propósito:
    // noutro idioma o telefone pode vir antes do nome.
    expect(marcado(T.rodape.ajuda())).toEqual(["Jogadores Anônimos"]);
  });

  it("a assinatura fecha a página", () => {
    expect(T.rodape.assinatura).toBe(
      "GeogeTips — matemática para ganhar. Feito com dados, não achismo."
    );
  });
});
