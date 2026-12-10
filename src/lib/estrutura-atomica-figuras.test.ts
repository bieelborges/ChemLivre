// Testes dos modelos das FIGURAS do módulo 1: caixas (Aufbau, Hund, Pauli) e as contas do átomo e dos gráficos.
// Valores de referência: configurações do CRC 84ª ed. (p. 1-19/1-20), exemplo do Miessler (Ex. 2.3, p. 32) e EI₁ do CRC (p. 10-178).
import { describe, expect, it } from 'vitest';
import type { Ocupacao } from './diagrama-energia';
import {
  conferirCaixas,
  configuracaoAufbau,
  distribuirHund,
  escrever,
  excecao,
  ocupacaoFundamental,
  ocupacaoVaziaDoElemento,
  ordemDePreenchimento,
  proximoEletron,
  subniveisDoDiagrama,
} from './estrutura-atomica-caixas';
import { blindagemPorSubnivel, camadas, eiSucessivas, quebrasDeTendencia, saltoDeCamada, saltosDeCamada, seriePeriodo, Z_COM_EI_SUCESSIVAS } from './estrutura-atomica-figuras';
import { porZ } from './estrutura-atomica';
import ionizacao from '../data/ionizacao-sucessiva.json';
import { nomeSubnivel } from './estrutura-atomica';

const copia = (o: Ocupacao): Ocupacao => JSON.parse(JSON.stringify(o));

describe('ordem de preenchimento (n + ℓ; Miessler p. 29)', () => {
  it('começa 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f', () => {
    expect(ordemDePreenchimento().slice(0, 13).map(nomeSubnivel)).toEqual(['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f']);
  });
  it('de Z = 1 a 36, só Cr e Cu fogem da ordem n + ℓ (configurações do CRC)', () => {
    const fogem = Array.from({ length: 36 }, (_, i) => i + 1).filter((Z) => excecao(Z) !== null);
    expect(fogem).toEqual([24, 29]);
  });
  it('Cr: esperado 4s² 3d⁴, observado 4s¹ 3d⁵', () => {
    const ex = excecao(24)!;
    expect(ex.esperada).toContain('4s² 3d⁴');
    expect(ex.observada).toContain('4s¹ 3d⁵');
  });
  it('escrever segue a ordem de preenchimento (4s antes de 3d)', () => {
    expect(escrever(configuracaoAufbau(21))).toBe('1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹');
  });
});

describe('caixas: Hund e a resposta', () => {
  it('distribuirHund espalha antes de emparelhar: p⁴ = ↑↓ ↑ ↑', () => {
    expect(distribuirHund(4, 3)).toEqual([[1, -1], [1, 0], [1, 0]]);
  });
  it('o diagrama do N mostra até o 2p e mais uma fileira vazia (3s)', () => {
    expect(subniveisDoDiagrama(7).map((s) => s.id)).toEqual(['1s', '2s', '2p', '3s']);
  });
  it('a ocupação fundamental de cada elemento (Z 1–36) passa na conferência', () => {
    for (let Z = 1; Z <= 36; Z++) expect(conferirCaixas(Z, ocupacaoFundamental(Z)).certo, `Z = ${Z}`).toBe(true);
  });
  it('o modo guiado, seguido do começo ao fim, chega à resposta', () => {
    for (const Z of [8, 24, 26, 29]) {
      let oc = ocupacaoVaziaDoElemento(Z);
      for (let passo = 0; passo < 40; passo++) {
        const p = proximoEletron(Z, oc);
        if (!p) break;
        oc = copia(oc);
        oc[p.subnivel][p.orbital][p.vaga] = p.spin;
      }
      expect(conferirCaixas(Z, oc).certo, `Z = ${Z}`).toBe(true);
    }
  });
});

describe('caixas: CONTROLES PLANTADOS (o erro tem de ser apontado, com a regra certa)', () => {
  it('Pauli: dois ↑ na mesma caixa', () => {
    const oc = ocupacaoFundamental(2); // He 1s²
    oc['1s'][0] = [1, 1];
    expect(conferirCaixas(2, oc).problemas.map((p) => p.regra)).toContain('pauli');
  });
  it('Hund: emparelhar no 2p do N com caixa vazia', () => {
    const oc = ocupacaoFundamental(7);
    oc['2p'] = [[1, -1], [1, 0], [0, 0]];
    const r = conferirCaixas(7, oc);
    expect(r.certo).toBe(false);
    expect(r.problemas.find((p) => p.regra === 'hund')?.subnivel).toBe('2p');
  });
  it('Hund: spins desemparelhados não paralelos no C', () => {
    const oc = ocupacaoFundamental(6);
    oc['2p'] = [[1, 0], [-1, 0], [0, 0]];
    expect(conferirCaixas(6, oc).problemas.map((p) => p.regra)).toContain('hund');
  });
  it('Aufbau: K com o elétron no 3d em vez do 4s', () => {
    const oc = ocupacaoFundamental(19);
    oc['4s'] = [[0, 0]];
    oc['3d'][0] = [1, 0];
    const r = conferirCaixas(19, oc);
    expect(r.problemas.find((p) => p.regra === 'aufbau')?.subnivel).toBe('3d');
  });
  it('exceção: Cr preenchido pela regra n + ℓ é apontado como exceção, não como erro de regra', () => {
    const oc = ocupacaoVaziaDoElemento(24);
    for (const s of configuracaoAufbau(24)) oc[nomeSubnivel(s)] = distribuirHund(s.eletrons, oc[nomeSubnivel(s)].length);
    const r = conferirCaixas(24, oc);
    expect(r.certo).toBe(false);
    expect(r.problemas.map((p) => p.regra)).toEqual(['excecao']);
  });
  it('contagem: elétron faltando', () => {
    const oc = ocupacaoFundamental(8);
    oc['2p'][2] = [0, 0];
    expect(conferirCaixas(8, oc).problemas.map((p) => p.regra)).toContain('contagem');
  });
});

describe('átomo: camadas e blindagem por subnível', () => {
  it('Na: camadas com 2, 8 e 1 elétrons', () => {
    expect(camadas(11).map((c) => c.eletrons)).toEqual([2, 8, 1]);
  });
  it('O 2p: as partes somam σ = 3,45 e Z_ef = 4,55 (Miessler, Ex. 2.3, p. 32)', () => {
    const b = blindagemPorSubnivel(8, { n: 2, l: 'p' });
    expect(b.sigma).toBeCloseTo(3.45, 10);
    expect(b.zef).toBeCloseTo(4.55, 10);
    expect(b.partes.reduce((t, p) => t + p.total, 0)).toBeCloseTo(3.45, 10);
    // o 1s blinda 0,85 por elétron; o 2s e os outros 2p, 0,35
    expect(b.partes.find((p) => p.nome === '1s')!.fator).toBe(0.85);
    expect(b.partes.find((p) => p.nome === '2p')!.eletrons).toBe(3);
  });
});

describe('gráficos: série do período e quebras de tendência', () => {
  it('EI₁ do período 2 vai de Li a Ne, em 8 posições', () => {
    const s = seriePeriodo(2, 'ei');
    expect(s.map((p) => p.el.simbolo)).toEqual(['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne']);
    expect(s.map((p) => p.x)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it('as quebras da EI₁ são B e O no período 2 e Al e S no 3 (CRC p. 10-178; Miessler p. 36–37)', () => {
    const p2 = seriePeriodo(2, 'ei');
    expect(quebrasDeTendencia(p2.map((p) => p.y)).map((i) => p2[i].el.simbolo)).toEqual(['B', 'O']);
    const p3 = seriePeriodo(3, 'ei');
    expect(quebrasDeTendencia(p3.map((p) => p.y)).map((i) => p3[i].el.simbolo)).toEqual(['Al', 'S']);
  });
  it('sem dado não vira zero: a afinidade do Be é null, e a série segue', () => {
    const s = seriePeriodo(2, 'afinidade');
    expect(s.find((p) => p.el.simbolo === 'Be')!.y).toBeNull();
  });
  it('controle plantado: série monotônica não tem quebra; null é pulado', () => {
    expect(quebrasDeTendencia([1, 2, 3, 4])).toEqual([]);
    expect(quebrasDeTendencia([1, null, 3, 2, 5])).toEqual([3]);
  });
});

describe('EI sucessivas (CRC 84ª ed., p. 10-178 e 10-180)', () => {
  it('H a Ar: cada elemento tem Z valores e a EI₁ bate com estrutura-atomica.json', () => {
    expect(Z_COM_EI_SUCESSIVAS).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    for (const Z of Z_COM_EI_SUCESSIVAS) {
      const l = eiSucessivas(Z);
      expect(l).toHaveLength(Z);
      expect(l[0].eV).toBe(porZ(Z)!.ei1_eV);
    }
  });
  it('cada EI é maior que a anterior (tirar elétron de um íon mais positivo custa mais)', () => {
    for (const Z of Z_COM_EI_SUCESSIVAS) for (const x of eiSucessivas(Z).slice(1)) expect(x.razao!).toBeGreaterThan(1);
  });
  it('o salto vem no elétron que sai do caroço: Na no 2º, Mg no 3º, Al no 4º, Si no 5º', () => {
    expect(['Na', 'Mg', 'Al', 'Si'].map((s, i) => saltoDeCamada(11 + i)!.k)).toEqual([2, 3, 4, 5]);
    expect(eiSucessivas(11)[1].subnivel).toBe('2p');
  });
  it('de Li a Ar, o maior salto (razão EIₖ/EIₖ₋₁) cai sempre numa passagem para uma camada de dentro', () => {
    // (no Al, o maior é o de n = 2 para n = 1, em k = 12: 4,7 vezes, contra 4,2 vezes em k = 4)
    for (let Z = 3; Z <= 18; Z++) {
      const l = eiSucessivas(Z);
      const maior = l.slice(1).reduce((m, x) => (x.razao! > m.razao! ? x : m));
      expect(saltosDeCamada(Z), `Z = ${Z}`).toContain(maior.k);
    }
    expect(saltosDeCamada(13)).toEqual([4, 12]);
  });
  it('controle plantado: H e He não têm salto de camada; Z fora do arquivo não inventa valor', () => {
    expect(saltoDeCamada(1)).toBeNull();
    expect(saltoDeCamada(2)).toBeNull();
    expect(eiSucessivas(19)).toEqual([]);
  });
});

describe('EI sucessivas: valores pinçados conferidos com o CRC 84ª ed. (imagem das páginas, revisão de 09/12)', () => {
  // [símbolo, k (EIₖ), valor impresso em eV, página do CRC]
  const PINCADOS: [string, number, number, string][] = [
    ['Na', 2, 47.2864, '10-178'],
    ['Mg', 3, 80.1437, '10-178'],
    ['Al', 4, 119.992, '10-178'],
    ['Si', 5, 166.767, '10-178'],
    ['O', 7, 739.29, '10-178'],
    ['F', 9, 1103.1176, '10-180'],
    ['Na', 11, 1648.702, '10-180'],
    ['Ar', 18, 4426.2296, '10-180'],
  ];
  type Dados = { elementos: { simbolo: string; ei_eV: (number | null)[] }[] };
  /** Lista dos pinçados que NÃO conferem com os dados (vazia = tudo confere). */
  const divergentes = (d: Dados) =>
    PINCADOS.filter(([s, k, v]) => d.elementos.find((e) => e.simbolo === s)?.ei_eV[k - 1] !== v).map(([s, k]) => `${s} EI${k}`);

  it.each(PINCADOS)('%s EI%i = %f eV (CRC p. %s)', (s, k, v) => {
    expect(ionizacao.elementos.find((e) => e.simbolo === s)!.ei_eV[k - 1]).toBe(v);
  });
  it('controle plantado: um dígito trocado que mantém a ordem crescente (Mg EI₃ 80,1437 → 81,1437) é pego', () => {
    const errado: Dados = JSON.parse(JSON.stringify(ionizacao));
    const mg = errado.elementos.find((e) => e.simbolo === 'Mg')!;
    mg.ei_eV[2] = 81.1437;
    // a ordem continua crescente (o teste da sequência NÃO pegaria)...
    expect(mg.ei_eV.every((v, i) => i === 0 || (v as number) > (mg.ei_eV[i - 1] as number))).toBe(true);
    // ...mas a conferência com os valores pinçados pega
    expect(divergentes(errado)).toEqual(['Mg EI3']);
    expect(divergentes(ionizacao as Dados)).toEqual([]);
  });
});
