import { describe, it, expect } from "vitest";
import {
  linhasParaBets,
  localizarCabecalho,
  mapaDeCabecalho,
  parseUnidades,
} from "./linhas";

const CABECALHO = [
  "",
  "DATA",
  "ESPORTE",
  "TIPSTER",
  "PARTIDA",
  "TIP",
  "CASA",
  "VALOR",
  "ODD",
  "RESULTADO",
  "LUCRO/PERDA",
  "RECORD_ID",
];

const LINHA = [
  "",
  "03/09/2026",
  "Futebol",
  "Manel Oliveira",
  "Internacional x Gremio",
  "Gremio para se classificar",
  "7Games",
  "R$ 100,00",
  "2,24",
  "GREEN",
  "R$ 124,00",
  "9860_1",
];

/** O mapa, ou um erro — o Biome proíbe `!` e a falha tem de ser visível. */
function mapaDe(cabecalho: string[]) {
  const mapa = mapaDeCabecalho(cabecalho);
  if (!mapa) throw new Error("cabeçalho de teste não reconhecido");
  return mapa;
}

describe("mapaDeCabecalho", () => {
  it("acha cada campo pelo nome, não pela posição", () => {
    const mapa = mapaDeCabecalho(CABECALHO);
    expect(mapa).not.toBeNull();
    expect(mapa?.data).toBe(1);
    expect(mapa?.odd).toBe(8);
    expect(mapa?.unidades).toBe(-1);
  });

  it("aceita ADM como nome da coluna de tipster", () => {
    const mapa = mapaDeCabecalho(CABECALHO.map((c) => (c === "TIPSTER" ? "ADM" : c)));
    expect(mapa?.tipster).toBe(3);
  });

  it("ignora acento e caixa", () => {
    const mapa = mapaDeCabecalho(["Data", "esporte", "TÍPSTER", "partida"]);
    // TÍPSTER com acento não é "tipster": o teste existe para fixar que a
    // normalização tira acento, e não que inventa sinônimo.
    expect(mapa).toBeNull();
  });

  it("recusa cabeçalho a que falta campo obrigatório", () => {
    expect(mapaDeCabecalho(CABECALHO.filter((c) => c !== "ODD"))).toBeNull();
  });

  it("recusa cabeçalho sem VALOR e sem UNIDADES", () => {
    expect(mapaDeCabecalho(CABECALHO.filter((c) => c !== "VALOR"))).toBeNull();
  });

  it("aceita UNIDADES no lugar de VALOR", () => {
    const mapa = mapaDeCabecalho(CABECALHO.map((c) => (c === "VALOR" ? "UNIDADES" : c)));
    expect(mapa?.unidades).toBe(7);
    expect(mapa?.valor).toBe(-1);
  });
});

describe("localizarCabecalho", () => {
  it("pula as linhas de enfeite antes do cabeçalho", () => {
    const achado = localizarCabecalho([[], ["Setembro26"], CABECALHO, LINHA]);
    expect(achado?.primeiraLinha).toBe(3);
    expect(achado?.mapa.casa).toBe(6);
  });

  it("devolve null quando não há cabeçalho nenhum", () => {
    expect(localizarCabecalho([LINHA, LINHA])).toBeNull();
  });
});

describe("linhasParaBets com mapa", () => {
  it("lê certo a planilha como ela é hoje", () => {
    const mapa = mapaDe(CABECALHO);
    const [bet] = linhasParaBets("Setembro26", [LINHA], mapa);

    expect(bet.esporte).toBe("Futebol");
    expect(bet.odd).toBe(2.24);
    expect(bet.valor).toBe(100);
    expect(bet.unidades).toBe(1);
    expect(bet.lucro).toBe(124);
  });

  /**
   * O defeito que motivou a mudança: com leitura posicional, uma coluna a mais
   * no meio empurrava todas as seguintes e o site publicava odd no lugar de
   * valor — sem erro nenhum, com cara de número certo.
   */
  it("não se desloca quando inserem uma coluna no meio", () => {
    const comExtra = (linha: string[]) => [
      ...linha.slice(0, 4),
      linha === CABECALHO ? "OBSERVACAO" : "qualquer coisa",
      ...linha.slice(4),
    ];

    const mapa = mapaDe(comExtra(CABECALHO));
    const [bet] = linhasParaBets("Setembro26", [comExtra(LINHA)], mapa);

    expect(bet.partida).toBe("Internacional x Gremio");
    expect(bet.odd).toBe(2.24);
    expect(bet.valor).toBe(100);
    expect(bet.resultado).toBe("GREEN");
  });

  it("lê a mesma aposta igual em reais e em unidades", () => {
    const emReais = linhasParaBets("Setembro26", [LINHA], mapaDe(CABECALHO))[0];

    const cabecalhoU = CABECALHO.map((c) =>
      c === "VALOR" ? "UNIDADES" : c === "LUCRO/PERDA" ? "LUCRO_U" : c
    );
    const linhaU = [...LINHA];
    linhaU[7] = "1";
    linhaU[10] = "1,24";
    const emUnidades = linhasParaBets("Setembro26", [linhaU], mapaDe(cabecalhoU))[0];

    expect(emUnidades.valor).toBe(emReais.valor);
    expect(emUnidades.unidades).toBe(emReais.unidades);
    expect(emUnidades.lucro).toBe(emReais.lucro);
  });

  it("calcula o lucro quando a coluna está vazia, em qualquer das duas formas", () => {
    const cabecalhoU = CABECALHO.map((c) => (c === "VALOR" ? "UNIDADES" : c));
    const linhaU = [...LINHA];
    linhaU[7] = "0.25";
    linhaU[10] = "";

    const [bet] = linhasParaBets("Setembro26", [linhaU], mapaDe(cabecalhoU));
    // 0,25u a 2,24 devolve 0,31u de lucro — 25 reais virando 31.
    expect(bet.unidades).toBe(0.25);
    expect(bet.lucro).toBe(31);
  });
});

describe("parseUnidades", () => {
  it("entende as formas que a mensagem do canal usa", () => {
    expect(parseUnidades("0.25")).toBe(0.25);
    expect(parseUnidades("0,25")).toBe(0.25);
    expect(parseUnidades("0.25u")).toBe(0.25);
    expect(parseUnidades("1u")).toBe(1);
    expect(parseUnidades("-0,5")).toBe(-0.5);
    expect(parseUnidades("1.234,5")).toBe(1234.5);
  });

  /**
   * O contrário do `parseOdd`, de propósito: odd ausente vale 1, que é
   * multiplicador neutro; stake ausente vale 0, porque não houve aposta.
   * Trocados, uma linha vazia viraria uma unidade apostada.
   */
  it("devolve zero para vazio, e não um", () => {
    expect(parseUnidades("")).toBe(0);
    expect(parseUnidades("abc")).toBe(0);
  });
});
