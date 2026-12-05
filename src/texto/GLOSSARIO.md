# Glossário do texto de tela

O que cada termo do domínio vira em inglês, e por quê. Vale para os dezoito
dicionários desta pasta, para `src/lib/perguntas.ts`, para as `keywords` do
layout raiz e para qualquer texto novo.

**Por que existe:** o risco da #218 nunca foi traduzir — foi traduzir o mesmo
termo de dois jeitos em arquivos diferentes. Medido antes de começar, nas 570
strings de tela: `apostas` aparece em 12 dos 18 dicionários, `casa` em 11,
`ROI` em 11, `lucro` em 10. Divergir em qualquer um deles deixa o site falando
duas línguas sobre a mesma coisa, e nenhum teste pega isso, porque cada
dicionário tem o seu teste e todos ficam verdes.

**A chave não se traduz.** Mesma regra que a #128 fixou em `caminhos.ts`:
chave é identificador, valor é nome. `apostas: "Bets"`, nunca `bets: "Bets"`.
Traduzir chave quebra em silêncio; não traduzir valor deixa o site pela metade.

**O docblock não se traduz.** É documentação de quem mantém, e o repositório
é em português — `AGENTS.md`, `CLAUDE.md`, as mensagens de commit. Só o valor
das strings é texto de tela. Mas docblock que **cita** uma string traduzida
tem de citar o texto novo: docblock que descreve o código errado é defeito
neste projeto.

---

## As duas decisões do Carlos (04/12/2026)

| português | inglês | por que, e não a alternativa |
| --- | --- | --- |
| casa (de apostas) | **bookmaker** | entendido no Reino Unido, Europa, Austrália, Índia e África — a maior parte do público de apostas fora dos EUA. `sportsbook` é americano e soa técnico para o resto |
| taxa de acerto | **win rate** | transparente na primeira leitura, sem jargão, e é o termo de planilha e painel de registro em inglês. `hit rate` faz pensar em cache; `strike rate` é turfe britânico |

---

## O que já estava em inglês, e fica

O vocabulário do domínio já era meio inglês antes desta issue. **Não mexer:**

`green` · `red` · `void` · `odd` / `odds` · `ROI` · `tip` / `tips` · `stake` ·
`hold` · `surebet` · `Kelly` · `feed` · `Telegram` · `MMA`

`Green`, `Red` e `Void` aparecem com inicial maiúscula quando são rótulo de
coluna ou de contagem, e minúsculas dentro de frase. É como já estão.

---

## Os números e as medidas

| português | inglês |
| --- | --- |
| banca | bankroll |
| unidade / unidades | unit / units |
| lucro | profit |
| prejuízo | loss |
| lucro / perda | profit / loss |
| valor apostado, total apostado | total staked |
| retorno | return |
| valor esperado | expected value |
| odd justa | fair odds |
| maior queda | max drawdown |
| média | average (`Odd méd.` → `Avg. odd`) |
| contagem | count |
| resultado | result |
| resultado consolidado | overall result |
| finalizadas | settled |
| pendente / pendentes | pending |
| anulada | void |
| em andamento | in progress |

**`maior queda` → `max drawdown`** e não "biggest drop": é o termo que quem
acompanha banca já conhece, e a #218 não é hora de inventar vocabulário.

**`total apostado` → `total staked`** e não "total bet": `staked` é o verbo do
domínio, e evita a ambiguidade de `bet` como substantivo e verbo na mesma
frase.

## As pessoas e as coisas

| português | inglês |
| --- | --- |
| aposta / apostas | bet / bets |
| adm / adms | tipster / tipsters |
| entrada (a tip enviada no canal) | tip |
| grupo | group |
| canal | channel |
| planilha | spreadsheet |
| planilha pública | public spreadsheet |
| partida | match |
| mercado | market |
| esporte | sport |
| mês / meses | month / months |
| período | period |
| intervalo (de datas) | date range |

**`adm` → `tipster`** já estava decidido: a rota `/adms` virou `/tipsters` na
#128, e o nome tem de concordar com o endereço.

**`entrada` → `tip`.** No corpus, "entrada" é sempre a tip publicada no canal
("Toda entrada é registrada na hora", "Cada entrada enviada no canal vira uma
linha"). Não é stake, não é entry.

## As telas

| rota | título em inglês |
| --- | --- |
| `/en` | GeogeTips — Maths that wins |
| `/en/dashboard` | Performance Dashboard |
| `/en/bets` | Bet Feed |
| `/en/history` | Month-by-Month History |
| `/en/tipsters` | Tipster Performance |
| `/en/stats` | Stats & Patterns |
| `/en/faq` | Frequently Asked Questions |
| `/en/calculator` | Expected Value Calculator |

## O slogan

`Matemática para ganhar` → **`Maths that wins`**
`Feito com dados, não achismo` → **`Built on data, not hunches`**

`Maths` e não `Math`: o público é majoritariamente de inglês britânico pela
mesma razão que escolheu `bookmaker`. É a linha mais brand-sensitive do
glossário — se o Carlos preferir outra, é a única troca que não tem argumento
técnico contra.

## O plural, e por que não mudou nada

`contagem(n, uma, varias)` em `forma.ts` usa `n === 1 ? uma : varias`, e isso
**já é a regra do inglês**: `1 bet`, `0 bets`, `2 bets`. O docblock dela
previa que a virada mudaria a saída no caso zero; não muda, porque a função
congelou a semântica que o inglês também tem. Em português o site escrevia
"0 apostas" contra o CLDR, que manda singular — era essa a divergência, e ela
desaparece sozinha.

---

## O que a conferência mudou depois de traduzido

Quatro varreduras conferiram os dezoito dicionários uns contra os outros, e não
cada um contra si — que é justamente o que teste de dicionário não faz. O que
elas acharam, e o que foi decidido:

| decisão | onde |
| --- | --- |
| **recorte** (a janela de aba + intervalo) → `view` | `painel.ts` |
| **seleção** (a perna de uma múltipla) → `selection` | `calculadora.ts` |
| rótulo de **cartão de indicador** vai em caixa de título | as cinco telas |
| nome curto de **termo** e **coluna de tabela** ficam em caixa de frase | `perguntas.ts`, `historico.ts` |

As duas primeiras são a mesma palavra em português e **não podem** ser a mesma
em inglês: num site de apostas, "selection" é a aposta que se escolheu. A
tradução tinha colapsado as duas, e nenhuma tela mostra as duas ao mesmo tempo
— por isso nenhum teste reclamaria.

As duas últimas são a regra de caixa. O Histórico tinha capitalizado dois
cartões e deixado dois em caixa de frase, com os dois lados presos por teste
verde; os quatro cartões agora seguem o português ("Resultado Consolidado" →
"Overall Result") e os cinco do Painel.

### Um vazamento que a extração tinha deixado passar

`src/components/Navigation.tsx` escrevia "Entrar no grupo grátis" à mão, no
botão do menu de celular, em vez de ler `telegram.botao`. Era a última cópia
datilografada da extração da #127, e nenhum teste de dicionário a alcançava —
apareceu numa varredura de português em `src/components` e `src/app`, que fora
dela só achou nome de marca de casa de apostas.

### Três sentinelas de dado que chegam à tela em português

`SEM_CASA = "Sem Casa"` (`lib/padroes.ts`), `"Aposta Registrada"` e `"Aposta"`
(`lib/linhas.ts`), e os rótulos do catálogo de grupos (`lib/grupos.ts`:
"Canal gratuito", "Grátis"). São texto de tela morando na camada de dados, e
duas delas são **comparadas** por outro código — `stats.ts` agrupa por
`SEM_CASA`, e Apostas compara contra `ADM_GERAL`. Trocar o valor sem mexer na
comparação muda comportamento em silêncio, que é o pior defeito pequeno que a
#151 mapeou. Ficam fora desta issue, com issue própria.

---

## O que esta tradução NÃO resolve

O bloco de conformidade de `moldura.ts` — 18+, risco de perda, "não somos casa
de apostas", Jogadores Anônimos e CVV 188 — está traduzido **ao pé da letra**,
e isso não o torna correto. Ele continua escrito para a lei brasileira, e os
dois canais de apoio são brasileiros. Trocar idade mínima e canal de apoio é a
**#130**, que depende de uma decisão de jurisdição que ninguém no projeto pode
tomar sozinho.

Traduzir sem avisar isto seria pior do que deixar em português: em português
pelo menos fica evidente para quem lê que o aviso é de outro país.
