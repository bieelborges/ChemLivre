// Testes do modelo de espectrofotometria (rode com: npm run testar).
// Os números vêm de src/data/co-acac3.json (Barnum 1961), não deste arquivo.
import { describe, expect, it } from 'vitest';
import dados from '../../data/co-acac3.json';
import {
  absorbancia,
  absorbanciaDeTransmitancia,
  concentracaoPelaCurva,
  concentracaoPorBeer,
  epsilonDeLog,
  regressaoLinear,
  transmitancia,
} from './espectro';

const bancada = dados.escolha_bancada; // etanol, 595 nm
const epsilon = epsilonDeLog(bancada.log_epsilon);

describe('Beer–Lambert com o [Co(acac)3] em etanol', () => {
  it('ε de log ε = 2,10 é cerca de 126 L/(mol·cm)', () => {
    expect(epsilon).toBeCloseTo(125.9, 1);
    expect(Math.round(epsilon)).toBe(bancada.epsilon_L_mol_cm);
  });

  it('A é proporcional à concentração (dobrar c dobra A)', () => {
    const a1 = absorbancia(epsilon, bancada.caminho_cm, 2e-3);
    const a2 = absorbancia(epsilon, bancada.caminho_cm, 4e-3);
    expect(a2 / a1).toBeCloseTo(2, 10);
  });

  it('com 1,0 × 10⁻³ mol/L e cubeta de 1 cm, A ≈ 0,126', () => {
    expect(absorbancia(epsilon, 1, 1e-3)).toBeCloseTo(0.1259, 4);
  });

  it('a concentração volta a partir da absorbância', () => {
    const a = absorbancia(epsilon, 1, 3.5e-3);
    expect(concentracaoPorBeer(a, epsilon, 1)).toBeCloseTo(3.5e-3, 12);
  });
});

describe('Transmitância', () => {
  it('A = 1 deixa passar 10% da luz; A = 0 deixa passar tudo', () => {
    expect(transmitancia(1)).toBeCloseTo(0.1, 12);
    expect(transmitancia(0)).toBe(1);
  });
  it('A e T são inversas uma da outra', () => {
    expect(absorbanciaDeTransmitancia(transmitancia(0.42))).toBeCloseTo(0.42, 12);
  });
  it('recusa transmitância impossível', () => {
    expect(() => absorbanciaDeTransmitancia(0)).toThrow();
    expect(() => absorbanciaDeTransmitancia(1.2)).toThrow();
  });
});

describe('Curva de calibração', () => {
  const concentracoes = [1e-3, 2e-3, 4e-3, 6e-3, 8e-3];

  it('com pontos exatos, a inclinação é ε·b, o intercepto é zero e R² = 1', () => {
    const pontos = concentracoes.map((c) => ({ x: c, y: absorbancia(epsilon, 1, c) }));
    const reta = regressaoLinear(pontos);
    expect(reta.inclinacao).toBeCloseTo(epsilon, 8);
    expect(reta.intercepto).toBeCloseTo(0, 10);
    expect(reta.r2).toBeCloseTo(1, 12);
    expect(reta.n).toBe(5);
  });

  it('um branco mal feito desloca o intercepto, não a inclinação', () => {
    const desvioDoBranco = 0.05;
    const pontos = concentracoes.map((c) => ({ x: c, y: absorbancia(epsilon, 1, c) + desvioDoBranco }));
    const reta = regressaoLinear(pontos);
    expect(reta.intercepto).toBeCloseTo(desvioDoBranco, 10);
    expect(reta.inclinacao).toBeCloseTo(epsilon, 8);
  });

  it('com dispersão nos pontos, R² fica abaixo de 1', () => {
    const erros = [0.004, -0.006, 0.005, -0.003, 0.002];
    const pontos = concentracoes.map((c, k) => ({ x: c, y: absorbancia(epsilon, 1, c) + erros[k] }));
    const reta = regressaoLinear(pontos);
    expect(reta.r2).toBeLessThan(1);
    expect(reta.r2).toBeGreaterThan(0.99);
  });

  it('a curva devolve a concentração de uma amostra desconhecida', () => {
    const pontos = concentracoes.map((c) => ({ x: c, y: absorbancia(epsilon, 1, c) }));
    const reta = regressaoLinear(pontos);
    const amostra = absorbancia(epsilon, 1, 5e-3);
    expect(concentracaoPelaCurva(amostra, reta)).toBeCloseTo(5e-3, 10);
  });

  it('recusa curvas impossíveis', () => {
    expect(() => regressaoLinear([{ x: 1, y: 1 }])).toThrow();
    expect(() => regressaoLinear([{ x: 1, y: 1 }, { x: 1, y: 2 }])).toThrow();
  });
});
