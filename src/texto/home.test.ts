import { describe, expect, it } from "vitest";
import { textoDaHome } from "./home";

/**
 * A trava do texto da home (#127).
 *
 * Os textos longos desta tela são montados por concatenação no dicionário, e
 * concatenação perde espaço calada. Quem provou que nenhuma perdeu foi o
 * retrato: o texto da home, os atributos, a estrutura inteira do `main` e o
 * HTML que o servidor manda saíram idênticos antes e depois da extração. Estes
 * testes são o que segura isso daqui para a frente.
 *
 * Quatro entradas o retrato **não** alcançou, porque dependem de a planilha
 * falhar e no modo demonstração ela sempre responde — `previa.*.semDado` e
 * `previa.semValor`. Essas foram conferidas caractere a caractere contra o
 * código da `main`, e é aqui que elas ficam travadas.
 */

const T = textoDaHome();

describe("título do hero", () => {
  // Era `TITULO_DA_HOME`, em `src/lib/constants.ts`, e **não tinha teste
  // nenhum** antes da #151: as duas strings mais vistas do site, a primeira
  // coisa que alguém lê na home e no cartão de link, sem trava.
  it("as duas metades são as que a home e a imagem escreviam", () => {
    expect(T.hero.primeira).toBe("Suas apostas merecem");
    expect(T.hero.segunda).toBe("matemática de verdade.");
  });

  it("só a segunda metade tem ponto final, e ela fecha a frase", () => {
    // As duas são uma frase só, partida em duas linhas: a primeira não fecha.
    expect(T.hero.primeira).not.toMatch(/[.!?]$/);
    expect(T.hero.segunda).toMatch(/\.$/);
  });

  it("nenhuma das duas tem espaço sobrando nas pontas", () => {
    // Entram no recorte da fonte e na animação letra a letra: espaço na ponta
    // vira um passo de animação vazio e um caractere a mais no pedido.
    expect(T.hero.primeira).toBe(T.hero.primeira.trim());
    expect(T.hero.segunda).toBe(T.hero.segunda.trim());
  });

  it("a segunda metade tem letra que a primeira não tem, e por isso as duas chamadas de fonte", () => {
    // O gerador da imagem pede a fonte ao Google **recortada** pelos
    // caracteres que vai desenhar, e faz uma chamada por face: a romana recebe
    // "GeogeTips" + a primeira metade, a itálica recebe a segunda.
    //
    // Este teste mostra por que as duas chamadas não são intercambiáveis: o
    // "á" de "matemática" existe só na segunda, e só a face itálica o desenha.
    // Apontar as duas chamadas para a mesma metade tiraria o glifo do PNG —
    // sem erro e sem teste vermelho. O guarda contra isso está em
    // `compartilhamento.test.ts`, que lê o código do gerador.
    const romana = new Set(`GeogeTips${T.hero.primeira}`);
    const faltando = [...new Set(T.hero.segunda)].filter((c) => !romana.has(c));
    expect(faltando).toContain("á");
  });
});

describe("texto da home", () => {
  it("o hero sai como a tela escrevia", () => {
    expect(T.selo).toBe("Análise · Dados · Apostas · Resultados");
    expect(T.chamada).toBe(
      "O GeogeTips transforma dados brutos em decisões inteligentes. Registre, " +
        "acompanhe e analise cada aposta com a clareza de quem usa números — não achismo."
    );
    expect(T.verResultados).toBe("Ver os resultados");
    expect(T.promessa).toBe(
      "Entrada gratuita pelo Telegram · resultados abertos na planilha pública"
    );
  });

  it("a faixa de números traz só a palavra, e não o número", () => {
    // O número mora num <span> com fonte mono e peso forte, e a palavra é nó de
    // texto irmão. Por isso `dias` não usa a `contagem` de forma.ts: ela
    // devolveria os dois juntos e o número perderia a fonte.
    expect(T.numeros.dias(1)).toBe("dia com aposta");
    expect(T.numeros.dias(5)).toBe("dias com aposta");
    expect(T.numeros.dias(0)).toBe("dias com aposta");
    expect(T.numeros.apostas({ quantas: 11, desde: "agosto de 2026" })).toBe(
      "apostas registradas desde agosto de 2026"
    );
    expect(T.numeros.apostasSemPeriodo(11)).toBe("apostas registradas");
    expect(T.numeros.acerto).toBe("taxa de acerto");
    expect(T.numeros.roi).toBe("de ROI");
    expect(T.numeros.bot).toBe("24/7");
    expect(T.numeros.botRotulo).toBe("bot automático");
  });

  // A nota do topo do arquivo dizia que o plural por ternário valia "para
  // `numeros.dias` e para mais nada nesta tela". Estava errada: `apostas` tem a
  // mesma estrutura e não escolhia o plural. Com uma aposta só, a faixa dizia
  // "1 apostas registradas" — e errava **duas** palavras, porque o particípio
  // concorda junto. É a #180.
  it("a faixa concorda o particípio junto do substantivo", () => {
    expect(T.numeros.apostas({ quantas: 1, desde: "agosto de 2026" })).toBe(
      "aposta registrada desde agosto de 2026"
    );
    expect(T.numeros.apostasSemPeriodo(1)).toBe("aposta registrada");

    // Zero no plural, como o resto do site.
    expect(T.numeros.apostasSemPeriodo(0)).toBe("apostas registradas");
    expect(T.numeros.apostas({ quantas: 2, desde: "ago/26" })).toBe(
      "apostas registradas desde ago/26"
    );
  });

  it("a prévia do Painel repete os rótulos dele, de propósito", () => {
    expect(T.previa.lucro.titulo).toBe("Lucro Acumulado");
    expect(T.previa.acerto.titulo).toBe("Taxa de Acerto");
    expect(T.previa.roi.titulo).toBe("ROI");
    expect(T.previa.lucro.unidades("4,61")).toBe("4,61u acumuladas");
    expect(T.previa.acerto.placar({ greens: "5", reds: "3" })).toBe("5 green · 3 red");
    expect(T.previa.roi.oddMedia("2,28")).toBe("odd média 2,28");
  });

  it("o ramo sem planilha, que a suíte de tela não alcança, fica travado aqui", () => {
    expect(T.previa.semValor).toBe("—");
    expect(T.previa.lucro.semDado).toBe("histórico completo");
    expect(T.previa.acerto.semDado).toBe("sobre apostas finalizadas");
    expect(T.previa.roi.semDado).toBe("lucro sobre o total apostado");
  });

  it("o endereço desenhado na barra falsa é o mesmo caminho do botão", () => {
    // Um é texto na tela, o outro é o href de "Ver os resultados". A #128
    // renomeou a rota, e agora os dois saem de `caminho("painel")` — não dá
    // mais para um mudar sem o outro. A literal fica aqui, datilografada, para
    // o valor em si continuar afirmado em algum lugar.
    expect(T.previa.endereco).toBe("/en/dashboard");
  });

  it("o título das funcionalidades vem em duas linhas, para quebrar onde quiser", () => {
    expect(T.funcionalidades.selo).toBe("Funcionalidades");
    expect(T.funcionalidades.titulo).toEqual([
      "Tudo que você precisa,",
      "nada que não precisa.",
    ]);
  });

  it("os cinco cartões saem inteiros, sem espaço perdido na emenda", () => {
    const f = T.funcionalidades;
    expect(f.registro.titulo).toBe("Registro automático");
    expect(f.registro.texto).toBe(
      "Cada entrada enviada no canal vira uma linha na planilha automaticamente, " +
        "com partida, mercado, odd e valor. Sem digitação manual e sem esquecer nenhuma."
    );
    expect(f.planilha.titulo).toBe("Planilha Sincronizada");
    expect(f.planilha.texto).toBe(
      "A planilha no Google Sheets continua viva e é a fonte de tudo que aparece " +
        "aqui — aberta para conferência linha a linha."
    );
    expect(f.adms.titulo).toBe("Análise por Adm");
    expect(f.adms.texto).toBe(
      "Descubra quem realmente coloca dinheiro no seu bolso e quem dá prejuízo, " +
        "com acerto, volume e ROI de cada um."
    );
    expect(f.estatisticas.titulo).toBe("Estatísticas Completas");
    expect(f.estatisticas.texto).toBe(
      "Lucro por esporte, casa, odds médias e ROI real — mês a mês, incluindo os " +
        "meses negativos."
    );
  });

  it("o cartão da banca fala em unidade e não cita moeda", () => {
    expect(T.funcionalidades.banca.titulo).toBe("Gestão de Banca");
    expect(T.funcionalidades.banca.texto).toBe(
      "Controle por unidades, como as tips saem no canal, com travas de " +
        "segurança e limites máximos. Quem preferir dinheiro diz quanto vale 1u " +
        "e vê o histórico inteiro na própria banca."
    );

    // O cartão era o único da home com valor em reais dentro. Com o público
    // fora do Brasil, citar moeda aqui fala com menos gente do que explicar a
    // unidade — e o valor de 1u continua a um clique, no Painel.
    expect(T.funcionalidades.banca.texto).not.toContain("R$");
  });

  it("os três passos saem na ordem e inteiros", () => {
    expect(T.passos.selo).toBe("Como Funciona");
    expect(T.passos.titulo).toBe("Três passos. Sem complicação.");
    expect([
      T.passos.entrada.titulo,
      T.passos.registro.titulo,
      T.passos.conferencia.titulo,
    ]).toEqual(["A entrada chega", "Entra na planilha", "Você confere"]);
    expect(T.passos.entrada.texto).toBe(
      "O adm envia a aposta no canal do Telegram, com a casa, o mercado e a odd."
    );
    expect(T.passos.registro.texto).toBe(
      "Toda entrada é registrada na hora — green, red ou anulada. Nada fica de fora."
    );
    expect(T.passos.conferencia.texto).toBe(
      "Os números deste site saem dessa planilha, que fica aberta para consulta a " +
        "qualquer momento."
    );
    expect(T.passos.link).toBe("Outras dúvidas frequentes");
  });

  it("nenhuma entrada de texto começa ou termina com espaço", () => {
    // A emenda de duas linhas é onde o espaço some ou dobra, e nenhuma destas
    // frases deveria carregar espaço nas pontas — as que precisam de espaço no
    // meio o têm dentro da própria string.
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
    varrer(T, "home");
    expect(sobrando).toEqual([]);
  });
  it("o contador do carrossel junta os dois números com a barra", () => {
    // Medido na home: os cinco cards escrevem de "01 / 05" a "05 / 05".
    expect(T.carrossel.contador({ atual: "01", total: "05" })).toBe("01 / 05");
    expect(T.carrossel.contador({ atual: "05", total: "05" })).toBe("05 / 05");
    // O zero à esquerda vem de fora: a casa decimal é desenho, e quem a
    // escolheu foi o componente.
    expect(T.carrossel.contador({ atual: "1", total: "5" })).toBe("1 / 5");
  });
});
