// Testes do modelo de cor (npm run testar). Curva: src/data/co-acac3.json (Barnum 1961, Fig. 3).
import { describe, expect, it } from 'vitest';
import dados from '../../data/co-acac3.json';
import { corDaSolucao, epsilonEm, funcoesDeCor, xyzTransmitido } from './cor';

const curva = dados.curva_visivel_etanol.pontos;

describe('Funções de cor (Wyman et al. 2013)', () => {
  it('ȳ tem o máximo perto de 555–570 nm, como a sensibilidade do olho', () => {
    let melhor = 0;
    let lMax = 0;
    for (let l = 380; l <= 780; l++) {
      const y = funcoesDeCor(l)[1];
      if (y > melhor) [melhor, lMax] = [y, l];
    }
    expect(lMax).toBeGreaterThanOrEqual(550);
    expect(lMax).toBeLessThanOrEqual(570);
  });
});

describe('Espectro do [Co(acac)3] em etanol', () => {
  it('ε em 595 nm é o da Tabela 2 (≈ 126)', () => {
    expect(epsilonEm(595, curva)).toBeCloseTo(10 ** 2.1, 0);
  });
  it('absorve menos no verde (≈ 510 nm) que no máximo d–d', () => {
    expect(epsilonEm(510, curva)).toBeLessThan(epsilonEm(595, curva));
  });
});

describe('Cor da solução', () => {
  it('o solvente puro (c = 0) aparece branco', () => {
    expect(corDaSolucao(curva, 0, 1)).toEqual([255, 255, 255]);
  });
  it('quanto mais concentrada, menos luz passa (Y diminui)', () => {
    const y1 = xyzTransmitido(curva, 2e-3, 1)[1];
    const y2 = xyzTransmitido(curva, 8e-3, 1)[1];
    expect(y2).toBeLessThan(y1);
  });
  it('a solução é verde: o canal G é o maior', () => {
    const [r, g, b] = corDaSolucao(curva, 8e-3, 1);
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
  });
});
