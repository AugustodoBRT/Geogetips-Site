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
 * anônimo — e qualquer função exposta roda com os poderes do dono. Por isso o
 * manifesto pede só `spreadsheets.readonly`: mesmo uma escrita escrita por
 * engano não teria permissão de acontecer.
 *
 * E é por isso que a leitura usa o serviço avançado `Sheets`, e não o
 * `SpreadsheetApp`: este último **exige** o escopo completo de planilhas,
 * leitura e escrita, mesmo para só ler. Com ele, a garantia acima deixaria
 * de existir e voltaria a depender de disciplina.
 *
 * **Nada recalcula.** ROI inclui anuladas e pendentes no investido, taxa de
 * acerto só olha finalizadas, VOID zera o lucro. Essas regras vivem em
 * src/lib/stats.ts e chegam aqui compiladas. Se você está prestes a escrever
 * uma conta neste arquivo, pare: ela já existe do outro lado.
 *
 * ## Por que as apostas vão inteiras para o navegador
 *
 * Os filtros (esporte, adm, casa, resultado) recalculam os KPIs. Fazer isso no
 * servidor custaria uma ida ao Google por clique — um a três segundos para
 * marcar "Futebol". Com as apostas do mês no cliente, que também recebe o
 * mesmo Contas.gs, filtrar é instantâneo e continua usando as funções do site.
 * Trocar de MÊS é que volta ao servidor, e é uma ação deliberada.
 */

/** A planilha pública do grupo gratuito. O ID não é segredo — o site o traz como padrão. */
var PLANILHA_ID = "1wIUWUDb4EjV2BfXZgIpYqOwxtjUEpkS46glw0nwdFEc";

/**
 * A aba inteira, e não um intervalo fixo.
 *
 * Era "B4:L", posicional, e uma coluna inserida na planilha faria o painel
 * mostrar odd no lugar de valor sem erro nenhum. Quem diz onde cada campo
 * está agora é o cabeçalho, pelo `Contas.localizarCabecalho`.
 */
var FAIXA = "A:Z";

/**
 * Quanto tempo o mês fica em cache.
 *
 * Sem isto cada visita relê a planilha inteira no servidor do Google. O site
 * usa 15s para o mês corrente; aqui 60s, porque não há revalidação em segundo
 * plano para esconder a releitura de quem chegar no momento errado.
 */
var CACHE_SEGUNDOS = 60;

/**
 * O CacheService recusa valor acima de 100KB por chave, e **todo** mês passa
 * disso: medidos em 01/12/2026, vão de 251KB (Julho26) a 623KB (Abril26, com
 * 2452 apostas). Guardar em uma chave só não cachearia nada — por isso o JSON
 * é fatiado, com uma chave extra dizendo em quantos pedaços ele ficou.
 *
 * 80KB dá folga confortável sob o teto.
 */
var CACHE_PEDACO = 80 * 1024;

function doGet(e) {
  var pedido = e && e.parameter ? e.parameter.mes : null;
  var pagina = HtmlService.createTemplateFromFile("pagina");

  var dados = dadosDoPainel(pedido);
  pagina.dados = dados;
  pagina.dadosJson = jsonParaScript(dados);

  return pagina
    .evaluate()
    .setTitle("GeogeTips — resultados")
    .addMetaTag("viewport", "width=device-width, initial-scale=1")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Usado pelo template para costurar estilo.html e companhia na página. */
function include(nome) {
  return HtmlService.createHtmlOutputFromFile(nome).getContent();
}

/**
 * JSON pronto para ir DENTRO de um `<script>`.
 *
 * O conteúdo vem da planilha, que o planilhador alimenta com o texto das
 * mensagens do canal — ou seja, é texto de fora. Jogado cru num bloco de
 * script, um `</script>` no meio de uma tip fecha o bloco ali e devolve o
 * resto ao parser como HTML: daí para executar script alheio é um passo.
 *
 * `<` e `>` escapados em \\u fecham essa porta, e `&` impede que uma entidade
 * HTML no texto seja reinterpretada. U+2028 e U+2029 são quebras de linha
 * para o JavaScript, mas não para o JSON, e quebrariam o parse sozinhas.
 *
 * O template usa `<?!= ?>` aqui porque o valor JÁ está escapado; `<?= ?>`
 * trocaria as aspas por &quot; e quebraria o JSON antes de a página abrir.
 */
function jsonParaScript(valor) {
  // Os dois separadores de linha do Unicode entram por codigo: escritos
  // literalmente, eles QUEBRAM este proprio arquivo, porque U+2028 termina
  // uma linha para o parser de JavaScript.
  var SEPARADOR_DE_LINHA = String.fromCharCode(0x2028);
  var SEPARADOR_DE_PARAGRAFO = String.fromCharCode(0x2029);

  return JSON.stringify(valor)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .split(SEPARADOR_DE_LINHA)
    .join("\\u2028")
    .split(SEPARADOR_DE_PARAGRAFO)
    .join("\\u2029");
}

/**
 * As abas de mês da planilha, da mais recente para a mais antiga.
 *
 * `ordemDaAba` devolve 0 para o que não é mês no padrão da planilha
 * ("Setembro26"), e é isso que mantém aba de apoio fora da navegação sem
 * precisar de lista negra.
 */
function mesesDisponiveis() {
  var meses = [];

  var abas = nomesDasAbas();
  for (var i = 0; i < abas.length; i++) {
    var nome = abas[i];
    var ordem = Contas.ordemDaAba(nome);
    if (ordem > 0) meses.push({ nome: nome, ordem: ordem });
  }

  meses.sort(function (a, b) {
    return b.ordem - a.ordem;
  });
  return meses;
}

/**
 * Tudo que a primeira pintura precisa: a lista de meses e o mês escolhido.
 *
 * Falha vira `{ erro: "..." }` e a página mostra o erro como erro. Nunca
 * devolve dado inventado — a mesma regra do site, onde falha de leitura não
 * pode cair em dados falsos em silêncio.
 */
function dadosDoPainel(pedido) {
  try {
    var meses = mesesDisponiveis();
    if (meses.length === 0) return { erro: "Nenhuma aba de mês encontrada na planilha." };

    // O mês pedido só vale se existir de verdade. Sem esta conferência, o
    // parâmetro do endereço viraria nome de aba arbitrário indo direto para
    // o getSheetByName.
    var escolhido = null;
    for (var i = 0; i < meses.length; i++) {
      if (meses[i].nome === pedido) escolhido = pedido;
    }
    // Sem pedido válido: o mês corrente, se existir, senão o mais recente.
    // O fallback não é luxo — a operação parou em setembro de 2026 e a
    // planilha não tem aba depois disso.
    if (!escolhido) {
      var doMes = Contas.abaDoMesAtual();
      escolhido = meses[0].nome;
      for (var j = 0; j < meses.length; j++) {
        if (meses[j].nome === doMes) escolhido = doMes;
      }
    }

    return {
      meses: meses.map(function (m) {
        return m.nome;
      }),
      aba: escolhido,
      apostas: apostasDaAba(escolhido),
    };
  } catch (erro) {
    return { erro: mensagemDe(erro) };
  }
}

/**
 * As apostas de uma aba, cruas, prontas para o cliente filtrar.
 *
 * **Exposta ao navegador** por `google.script.run`, para a troca de mês não
 * recarregar a página inteira. É leitura pura, e o manifesto só concede
 * `spreadsheets.readonly` — mas o nome da aba ainda é conferido contra as abas
 * reais, porque quem chama do console escolhe o argumento.
 *
 * Nota para quando o Sigma entrar: a planilha dele é privada e as apostas têm
 * 3 dias de atraso, aplicados no servidor (ver /api/bets). O atraso teria de
 * ser aplicado AQUI, antes do retorno — caso contrário esta função entrega
 * entrada paga de graça para quem souber chamá-la.
 */
function apostasDaAba(aba) {
  if (nomesDasAbas().indexOf(aba) === -1) throw new Error("Mês inexistente.");

  var chave = "mes-v2-" + aba;
  var guardado = lerDoCache(chave);
  if (guardado) return JSON.parse(guardado);

  // FORMATTED_VALUE, e não UNFORMATTED: devolve o texto como está na tela
  // ("R$ 100,00", "03/09/2026", "GREEN"), que é exatamente o que o site
  // recebe do CSV. Sem formatação viriam número e data crus, e o parsing do
  // linhasParaBets receberia um tipo que ele não espera.
  //
  // O nome da aba vai entre apóstrofos porque a notação A1 exige isso para
  // nome com espaço; sem eles, uma aba "Setembro 26" quebraria o intervalo.
  var resposta = Sheets.Spreadsheets.Values.get(PLANILHA_ID, "'" + aba + "'!" + FAIXA, {
    valueRenderOption: "FORMATTED_VALUE",
  });

  // A API corta as células vazias do fim de cada linha, então as linhas vêm
  // de tamanhos diferentes. O `linhasParaBets` lê com `row[i] || ""`, então
  // coluna ausente vira vazio em vez de quebrar.
  var linhas = resposta.values || [];

  var achado = Contas.localizarCabecalho(linhas);
  if (!achado) {
    throw new Error(
      // Gêmea datilografada da de `src/lib/sheets.ts`, que desde a #207 é
      // derivada de `linhas.ts`. Esta não passa pelo gerador, então
      // `src/lib/sheets.test.ts` lê este arquivo e cobra que as duas nomeiem
      // as mesmas colunas. Desduplicar de verdade é a #208.
      'A aba "' + aba + '" não tem um cabeçalho reconhecível. São esperadas as ' +
        "colunas DATA, ESPORTE, ADM, PARTIDA, TIP, CASA, ODD e RESULTADO, " +
        "mais STAKE_U ou VALOR."
    );
  }

  var apostas = Contas.linhasParaBets(aba, linhas.slice(achado.primeiraLinha), achado.mapa);

  guardarNoCache(chave, JSON.stringify(apostas));
  return apostas;
}

/**
 * Os nomes das abas da planilha.
 *
 * Pede só `sheets.properties.title` porque o resto da resposta é enorme —
 * uma planilha com seis meses de apostas traz metadados de toda célula
 * formatada se ninguém recortar os campos.
 */
function nomesDasAbas() {
  var meta = Sheets.Spreadsheets.get(PLANILHA_ID, { fields: "sheets.properties.title" });
  var abas = meta.sheets || [];
  var nomes = [];
  for (var i = 0; i < abas.length; i++) nomes.push(abas[i].properties.title);
  return nomes;
}

/** Texto fatiado em pedaços que cabem numa chave, mais a contagem. */
function guardarNoCache(chave, texto) {
  var mapa = {};
  var n = 0;
  for (var i = 0; i < texto.length; i += CACHE_PEDACO) {
    mapa[chave + "-" + n] = texto.slice(i, i + CACHE_PEDACO);
    n++;
  }
  mapa[chave + "-n"] = String(n);

  try {
    CacheService.getScriptCache().putAll(mapa, CACHE_SEGUNDOS);
  } catch (erro) {
    // Cache é otimização: se o Google recusar, a página continua certa, só
    // mais lenta. Não vale derrubar a leitura por causa disso.
  }
}

/**
 * O texto de volta, ou null.
 *
 * Pedaço que falte — expirado antes dos irmãos, ou despejado — devolve null e
 * manda reler a planilha. Remendar com o que sobrou entregaria JSON cortado
 * ao meio, que é pior que não ter cache nenhum.
 */
function lerDoCache(chave) {
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get(chave + "-n"));
  if (!n) return null;

  var chaves = [];
  for (var i = 0; i < n; i++) chaves.push(chave + "-" + i);

  var mapa = cache.getAll(chaves);
  var partes = [];
  for (var j = 0; j < n; j++) {
    var pedaco = mapa[chave + "-" + j];
    if (pedaco == null) return null;
    partes.push(pedaco);
  }
  return partes.join("");
}

/**
 * A mensagem do Google costuma ser útil ("You do not have permission to call
 * openById"), e escondê-la atrás de "erro ao carregar" transforma um problema
 * de permissão em meia hora de investigação.
 */
function mensagemDe(erro) {
  return String(erro && erro.message ? erro.message : erro);
}
