/**
 * Painel-ponte do GeogeTips — servidor.
 *
 * Vitrine pública dos números do grupo enquanto o site não tem onde morar
 * (issue #177). Lê a planilha, calcula com as MESMAS funções do site
 * (Contas.gs, gerado de src/lib) e devolve uma página pronta.
 *
 * ## Duas regras que não se negociam aqui
 *
 * **Nada escreve.** O web app é publicado como "qualquer pessoa" e executa
 * como o dono da planilha. Nessa configuração o script não sabe quem está do
 * outro lado — `Session.getActiveUser().getEmail()` volta vazio para visitante
 * anônimo — e qualquer função exposta roda com os poderes do dono. Um
 * visitante consegue chamá-la pelo console do navegador. Por isso o manifesto
 * pede só `spreadsheets.readonly`: mesmo uma escrita escrita por engano não
 * teria permissão para acontecer.
 *
 * **Nada recalcula.** ROI inclui anuladas e pendentes no investido, taxa de
 * acerto só olha finalizadas, VOID zera o lucro. Essas regras vivem em
 * src/lib/stats.ts e chegam aqui compiladas. Se você está prestes a escrever
 * uma conta neste arquivo, pare: ela já existe do outro lado.
 */

/** A planilha pública do grupo gratuito. O ID não é segredo — o site o traz como padrão. */
var PLANILHA_ID = "1wIUWUDb4EjV2BfXZgIpYqOwxtjUEpkS46glw0nwdFEc";

/** Da coluna DATA até RECORD_ID, a partir da primeira linha de dados. */
var FAIXA = "B4:L";

/**
 * Quanto tempo a página fica em cache.
 *
 * Sem isto cada visita relê a planilha inteira no servidor do Google. O site
 * usa 15s para o mês corrente; aqui 60s, porque não há revalidação em segundo
 * plano para esconder a releitura de quem chegar no momento errado.
 */
var CACHE_SEGUNDOS = 60;

/** Só o resultado calculado entra no cache: a planilha crua estoura os 100KB por chave. */
var CHAVE_CACHE = "painel-v1";

function doGet() {
  var pagina = HtmlService.createTemplateFromFile("pagina");
  pagina.dados = dadosDoPainel();

  return pagina
    .evaluate()
    .setTitle("GeogeTips — resultados")
    .addMetaTag("viewport", "width=device-width, initial-scale=1")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Usado pelo template para costurar estilo.html na página. */
function include(nome) {
  return HtmlService.createHtmlOutputFromFile(nome).getContent();
}

/**
 * Os números da aba mais recente, prontos para a tela.
 *
 * Devolve sempre um objeto; falha vira `{ erro: "..." }` e a página mostra o
 * erro como erro. Nunca devolve dado inventado — a mesma regra do site, onde
 * falha de leitura não pode cair em dados falsos em silêncio.
 */
function dadosDoPainel() {
  var cache = CacheService.getScriptCache();
  var guardado = cache.get(CHAVE_CACHE);
  if (guardado) return JSON.parse(guardado);

  try {
    var planilha = SpreadsheetApp.openById(PLANILHA_ID);
    var aba = abaMaisRecente(planilha);
    if (!aba) return { erro: "Nenhuma aba de mês encontrada na planilha." };

    // getDisplayValues, e não getValues: devolve o texto como está na tela
    // ("R$ 100,00", "03/09/2026", "GREEN"), que é exatamente o que o site
    // recebe do CSV. getValues devolveria Date e Number, e aí o parsing do
    // linhasParaBets receberia um tipo que ele não espera.
    var linhas = planilha.getSheetByName(aba).getRange(FAIXA).getDisplayValues();
    var apostas = Contas.linhasParaBets(aba, linhas);

    if (apostas.length === 0) return { erro: "A aba " + aba + " não tem apostas." };

    var s = Contas.computeStatsFromBets(apostas);
    var dados = {
      aba: aba,
      lucro: s.totalLucro,
      unidades: s.totalUnidades,
      roi: s.roi,
      apostas: s.totalBets,
      taxaAcerto: s.taxaAcerto,
      pendentes: s.pendings,
      curva: curvaDaBanca(apostas),
      atualizado: new Date().toISOString(),
    };

    cache.put(CHAVE_CACHE, JSON.stringify(dados), CACHE_SEGUNDOS);
    return dados;
  } catch (e) {
    // A mensagem do Google aqui costuma ser útil ("You do not have permission
    // to call openById"), e esconder isso atrás de "erro ao carregar" só
    // transforma um problema de permissão em meia hora de investigação.
    return { erro: String(e && e.message ? e.message : e) };
  }
}

/**
 * A aba do mês corrente; se ela não existir, a mais recente que existir.
 *
 * O fallback não é luxo: a operação parou em setembro de 2026 e a planilha não
 * tem aba de outubro em diante. Sem isto o painel abriria vazio justamente
 * agora, que é quando ele precisa provar que funciona.
 */
function abaMaisRecente(planilha) {
  var doMes = Contas.abaDoMesAtual();
  var melhor = null;
  var melhorOrdem = -1;

  var abas = planilha.getSheets();
  for (var i = 0; i < abas.length; i++) {
    var nome = abas[i].getName();
    if (nome === doMes) return nome;

    var ordem = Contas.ordemDaAba(nome);
    if (ordem > melhorOrdem) {
      melhorOrdem = ordem;
      melhor = nome;
    }
  }
  return melhor;
}

/**
 * Lucro acumulado dia a dia, do mais antigo para o mais novo.
 *
 * `agruparPorDia` devolve na ordem do feed (mais recente primeiro, longo prazo
 * no fim), que é o contrário do que uma curva precisa. A soma é acumulada
 * aqui, mas o lucro de cada dia vem pronto de lá — nenhuma regra nova.
 */
function curvaDaBanca(apostas) {
  var dias = Contas.agruparPorDia(apostas).slice();
  dias.sort(function (a, b) {
    return Contas.parseDateTimestamp(a.data) - Contas.parseDateTimestamp(b.data);
  });

  var acumulado = 0;
  return dias.map(function (dia) {
    acumulado += dia.lucro;
    return { data: dia.data, lucro: Math.round(acumulado * 100) / 100 };
  });
}
