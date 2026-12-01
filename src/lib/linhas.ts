/**
 * Da linha da planilha para a aposta: parsing e ordenação, sem I/O.
 *
 * Saiu de sheets.ts para poder ser reaproveitado fora do Next. O arquivo de
 * lá carrega googleapis e node:fs, que não existem em todo lugar onde estas
 * regras precisam valer — o painel-ponte do Apps Script é o primeiro caso.
 * Duplicar o parsing lá seria criar uma segunda definição de GREEN, RED e
 * VOID, e é exatamente assim que dois painéis do mesmo grupo passam a mostrar
 * números diferentes.
 *
 * Aqui dentro não entra leitura de planilha, credencial nem cache: só função
 * pura, que roda igual no servidor, no teste e no Google.
 */
import type { BetItem, BetResult } from "./types";
import { reaisParaUnidades } from "./constants";
import { inicioDeHoje, parseDateTimestamp } from "./date";
import { SEM_DATA, ESPORTE_PADRAO, ADM_GERAL, SEM_CASA } from "./padroes";

export function parseCurrency(str: string): number {
  if (!str) return 0;
  // "-R$ 50,00", "R$ 150,00", "-R$160,00", "R$11.771,29"
  const cleaned = str
    .replace(/R\$/g, "")
    .replace(/\s+/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

export function parseOdd(str: string): number {
  if (!str) return 1.0;
  const num = parseFloat(str.replace(",", ".").trim());
  return Number.isNaN(num) ? 1.0 : num;
}

export function parseResultado(raw: string): BetResult {
  const r = raw.toUpperCase();
  // VOID antes de tudo: "ANULADA" e "REEMBOLSADA" não podem cair em GREEN/RED
  if (
    r.includes("VOID") ||
    r.includes("ANULAD") ||
    r.includes("CANCELAD") ||
    r.includes("REEMBOLS") ||
    r.includes("DEVOLVID")
  ) {
    return "VOID";
  }
  // "HALF LOST" contém LOST e cairia em RED por acidente. Perda/ganho parcial
  // fica na categoria do sinal, e o lucro real vem da coluna LUCRO da planilha.
  if (r.includes("HALF")) {
    return r.includes("WON") || r.includes("WIN") ? "GREEN" : "RED";
  }
  if (r.includes("GREEN") || r.includes("WIN") || r.includes("GANHA")) return "GREEN";
  if (r.includes("RED") || r.includes("LOSS") || r.includes("PERDIDA")) return "RED";
  return "PENDENTE";
}
/**
 * Transforma as linhas B..L em apostas. Igual para API e leitura pública.
 *
 * Exportada — junto dos quatro parsers acima — para o teste alcançar. São as
 * funções onde um engano vira número errado no ar sem quebrar nada, que é
 * exatamente o tipo de defeito que só teste pega.
 */
export function linhasParaBets(tab: string, rows: string[][]): BetItem[] {
  const bets: BetItem[] = [];

  rows.forEach((row, index) => {
    const dataStr = (row[0] || "").trim();
    const partida = (row[3] || "").trim();
    if (!dataStr && !partida) return;

    const odd = parseOdd((row[7] || "").trim());
    const valor = parseCurrency((row[6] || "").trim());
    const resultado = parseResultado((row[8] || "PENDENTE").trim());
    const lucroRaw = (row[9] || "").trim();

    let lucro = 0;
    if (resultado === "VOID") {
      lucro = 0;
    } else if (lucroRaw) {
      lucro = parseCurrency(lucroRaw);
    } else if (resultado === "GREEN") {
      lucro = valor * (odd - 1);
    } else if (resultado === "RED") {
      lucro = -valor;
    }

    bets.push({
      id: (row[10] || "").trim() || `${tab}-${index + 4}`,
      data: dataStr || SEM_DATA,
      esporte: (row[1] || "").trim() || ESPORTE_PADRAO,
      tipster: (row[2] || "").trim() || ADM_GERAL,
      partida: partida || "Aposta Registrada",
      tip: (row[4] || "").trim() || "Aposta",
      casa: (row[5] || "").trim() || SEM_CASA,
      // Três casas: a planilha tem odds como 2,625, e duas as mostravam
      // "2,63" no feed, no detalhe e no CSV. A tela escreve a terceira só
      // quando ela existe (`formatarOddExata`).
      odd: parseFloat(odd.toFixed(3)),
      valor: parseFloat(valor.toFixed(2)),
      unidades: reaisParaUnidades(valor),
      resultado,
      lucro: parseFloat(lucro.toFixed(2)),
    });
  });

  return ordenarApostas(bets);
}
/**
 * Ordem do feed: mais recente primeiro, com as de longo prazo no fim.
 *
 * Duas regras, nesta ordem.
 *
 * **Aposta de longo prazo pendente vai para o fim.** Campeão de campeonato,
 * artilheiro e rebaixamento são lançados com a data do evento, meses à frente.
 * Ordenando só por data decrescente, elas ficavam acima das apostas de hoje —
 * e a primeira linha do feed, que qualquer um lê como "a mais recente", era uma
 * aposta que só resolve no ano que vem. Entre elas, a que resolve antes vem
 * primeiro. Quando o resultado sai, a aposta deixa de ser pendente e volta ao
 * lugar cronológico dela.
 *
 * **O resto é do mais recente para o mais antigo, com desempate dentro do
 * mesmo dia.** Ordenar só pela data preservava a ordem da planilha, que é
 * crescente: "Últimas Apostas Registradas" mostrava as PRIMEIRAS do dia. A
 * posição na planilha desempata.
 *
 * Nada aqui muda número: a aposta de longo prazo continua contando no ROI, no
 * investido e nos pendentes exatamente como contava. Isto é ordenação.
 */
export function ordenarApostas(bets: BetItem[], ref: Date = new Date()): BetItem[] {
  const hoje = inicioDeHoje(ref);

  return bets
    .map((bet, posicao) => {
      const ts = parseDateTimestamp(bet.data);
      return {
        bet,
        posicao,
        ts,
        longoPrazo: bet.resultado === "PENDENTE" && ts > hoje,
      };
    })
    .sort((a, b) => {
      if (a.longoPrazo !== b.longoPrazo) return a.longoPrazo ? 1 : -1;
      // Entre as de longo prazo, a que resolve antes vem primeiro.
      if (a.longoPrazo) return a.ts - b.ts || a.posicao - b.posicao;
      return b.ts - a.ts || b.posicao - a.posicao;
    })
    .map((x) => x.bet);
}
