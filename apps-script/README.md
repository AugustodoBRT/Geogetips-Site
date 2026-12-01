# Painel-ponte (Google Apps Script)

Vitrine pública dos números do grupo enquanto o site não tem onde morar
(issue #177). É **ponte**: sai de cena quando a Vercel entrar, e por isso não
tenta ser o site inteiro — sem logos de casa, sem filtros, sem as outras
telas.

## O que é cada arquivo

| Arquivo | Origem |
|---|---|
| `Painel.gs` | escrito à mão — lê a planilha, monta o payload |
| `pagina.html` | escrito à mão — a tela |
| `cliente.html` | escrito à mão — formatação e a curva em SVG |
| `appsscript.json` | escrito à mão — manifesto |
| **`Contas.gs`** | **gerado** de `src/lib/{stats,dias,linhas,constants,date}.ts` |
| **`estilo.html`** | **gerado** dos blocos de token do `src/app/globals.css` |

Os dois gerados saem de `npm run gerar:contas`. **Não edite nenhum dos dois à
mão** — a próxima geração apaga a mudança, e, pior, o painel passa a mostrar
número ou cor diferente do site. Mexa no TypeScript e gere de novo.

## Por que as contas vêm compiladas

ROI inclui anuladas e pendentes no investido, taxa de acerto só olha
finalizadas, VOID zera o lucro. Reescrever essas regras aqui faria os dois
painéis divergirem em algum mês — e o site se apresenta como "os números batem
com a planilha".

Conferido contra a planilha real em 01/12/2026: aba Setembro26, lucro de
R$ 11.141,50, mesmo valor que a célula LUCRO/PERDA NO MÊS.

## Nada escreve, e isso é estrutural

O web app é publicado como "qualquer pessoa" e executa como o dono. Nessa
configuração o script **não sabe quem está do outro lado** —
`Session.getActiveUser().getEmail()` volta vazio para visitante anônimo — e
qualquer função exposta roda com os poderes do dono, chamável do console do
navegador por qualquer visitante.

Por isso o manifesto pede só `spreadsheets.readonly`. Uma escrita escrita por
engano não teria permissão de acontecer. Quem edita, edita na planilha, e o
controle disso continua sendo o compartilhamento do Google.

## Como publicar

Uma vez, na máquina de quem publica:

```bash
npm install -g @google/clasp
clasp login
```

Criar o projeto (só na primeira vez), a partir da raiz do repositório:

```bash
clasp create --type webapp --title "GeogeTips — painel" --rootDir apps-script
```

Isso escreve um `.clasp.json` na raiz, com o `scriptId`. Ele está no
`.gitignore`: é o endereço do projeto de quem publicou, não configuração do
repositório.

A cada versão:

```bash
npm run gerar:contas
clasp push
clasp deploy --description "painel-ponte"
```

Na primeira execução o Google pede autorização para ler planilhas. É uma
conta só — a de quem publica.

### A configuração que faz ser público

No editor (`clasp open`), em **Implantar → Nova implantação → App da Web**:

- **Executar como:** Eu
- **Quem pode acessar:** **Qualquer pessoa**

"Qualquer pessoa com Conta do Google" **não** serve: pede login e derruba o
propósito. O `appsscript.json` já declara isso, mas a interface pede
confirmação na primeira implantação.

## O que medir quando subir

Quatro coisas que só a publicação responde:

1. **Tempo de carga real**, com cache frio e quente.
2. **O cartão de link no Telegram.** A página roda dentro de um iframe do
   Google. `addMetaTag` existe, mas não está confirmado que os robôs de
   preview leem as tags através do wrapper. Teste colando a URL num chat.
3. **O tema escuro**, que aqui só pinta o iframe — o wrapper externo é do
   Google e continua claro.
4. **Acesso anônimo**, em aba anônima, sem nenhuma conta logada.

## O que ficou fora, de propósito

- **Logos das casas e selos de esporte** — casa e esporte saem como texto.
- **As outras telas** (feed, estatísticas, adms, histórico).
- **Idioma.** O painel está em português; o site vai ao ar em inglês. Se a
  ponte durar, isto vira divergência visível e precisa de decisão.
- **O grupo Sigma.** Se um dia vier para cá, os 3 dias de atraso precisam ser
  aplicados **no servidor**, antes de os dados saírem do `doGet`, como já
  acontece em `/api/bets` e `/api/resumo`. Sem isso o painel público entrega
  entrada paga de graça.
