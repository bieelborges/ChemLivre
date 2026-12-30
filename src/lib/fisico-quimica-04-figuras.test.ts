import { describe, it, expect } from 'vitest';
import { pontoCritico, pontoTriplo } from './fisico-quimica-04-potencial-quimico-e-fases';
import { enchimento, entalpiaDaReta, entropia, fasesNoTrecho, fusaoSob, primeiraOrdem, razaoEspremido, segundaOrdem, submerso, subidaMu, temFronteira, TF_BENZENO, vantagemDoSolido, vaporBenzeno, volumeMolar } from './fisico-quimica-04-figuras';

describe('prensa', () => {
  it('apertar derrete o gelo e congela o CO₂ líquido', () => {
    expect(vantagemDoSolido('agua', 270, 1)).toBeGreaterThan(0);
    expect(vantagemDoSolido('agua', 270, 600)).toBeLessThan(0);
    expect(vantagemDoSolido('co2', 222, 10)).toBeLessThan(0);
    expect(vantagemDoSolido('co2', 222, 600)).toBeGreaterThan(0);
  });
  it('a vantagem perdida pelo gelo é (Vs − Vl)Δp, dentro de 5 %', () => {
    const perdida = vantagemDoSolido('agua', 270, 1) - vantagemDoSolido('agua', 270, 501);
    const dV = subidaMu('agua', 'solido', 500) - subidaMu('agua', 'liquido', 500);
    expect(Math.abs(perdida / dV - 1)).toBeLessThan(0.05);
  });
  it('1000 bar: água −7,5 K, CO₂ +20 K', () => {
    expect(fusaoSob('agua', 1000) - 273.16).toBeCloseTo(-7.5, 1);
    expect(fusaoSob('co2', 1000) - 216.8).toBeCloseTo(20, 0);
  });
});

describe('mapa p–T', () => {
  const k = pontoCritico('co2');
  it('o fluido enche o recipiente sem salto em volta do ponto crítico', () => {
    const acima = k.T + 0.01;
    expect(enchimento('co2', acima, k.p * 0.999)).toBeCloseTo(enchimento('co2', acima, k.p * 1.001), 2);
    expect(enchimento('co2', k.T - 0.01, k.p * 1.01)).toBeCloseTo(enchimento('co2', acima, k.p * 1.01), 1);
  });
  it('a 1 atm o CO₂ pula o líquido e a água não', () => {
    expect(fasesNoTrecho('co2', { T: 160, p: 101325 }, { T: 300, p: 101325 })).toEqual(['solido', 'gas']);
    expect(fasesNoTrecho('agua', { T: 250, p: 101325 }, { T: 450, p: 101325 })).toEqual(['solido', 'liquido', 'gas']);
  });
  it('por cima do ponto crítico não há fronteira', () => {
    const volta = [{ T: 280, p: 1.5e7 }, { T: 330, p: 1.5e7 }, { T: 330, p: 2e6 }, { T: 280, p: 2e6 }];
    const seq = volta.slice(1).flatMap((b, i) => fasesNoTrecho('co2', volta[i]!, b)).filter((f, i, a) => f !== a[i - 1]);
    expect(seq).toEqual(['liquido', 'supercritico', 'gas']);
    expect(seq.slice(1).some((f, i) => temFronteira(seq[i]!, f))).toBe(false);
  });
});

describe('volume molar e espremer', () => {
  it('gelo boia com 92 % submerso; CO₂ sólido afunda', () => {
    expect(submerso('agua')).toBeCloseTo(0.918, 3);
    expect(submerso('co2')).toBe(1);
    expect(volumeMolar('agua', 'solido')).toBeGreaterThan(volumeMolar('agua', 'liquido'));
    expect(volumeMolar('co2', 'solido')).toBeLessThan(volumeMolar('co2', 'liquido'));
  });
  it('100 bar: benzeno +43 % (Self-test 4.2), água perto de +8 %', () => {
    expect(razaoEspremido('benzeno', 100)).toBeCloseTo(1.43, 2);
    expect(razaoEspremido('agua', 100)).toBeCloseTo(1.076, 2);
  });
});

describe('tubo de benzeno', () => {
  const incl = (a: number, b: number) => Math.log(vaporBenzeno(b) / vaporBenzeno(a)) / (1 / b - 1 / a);
  it('ferve a 1 atm, é contínuo ao congelar e fica mais íngreme no sólido', () => {
    expect(vaporBenzeno(353.2)).toBeCloseTo(101325, 0);
    expect(vaporBenzeno(TF_BENZENO - 1e-6)).toBeCloseTo(vaporBenzeno(TF_BENZENO), 0);
    expect(entalpiaDaReta(incl(290, 340))).toBeCloseTo(30.8, 5);
    expect(entalpiaDaReta(incl(250, 270))).toBeCloseTo(41.39, 5);
  });
  it('triplo da água e do CO₂ continuam os do livro', () => {
    expect(pontoTriplo('agua').T).toBe(273.16); expect(pontoTriplo('co2').T).toBe(216.8);
  });
});

describe('ordens de transição', () => {
  it('1ª ordem: T parada e S subindo; 2ª ordem: T nunca para', () => {
    expect(primeiraOrdem(0.4).T).toBe(1); expect(primeiraOrdem(0.6).T).toBe(1);
    expect(entropia(primeiraOrdem, 0.7) - entropia(primeiraOrdem, 0.3)).toBeCloseTo(0.4, 2);
    for (let q = 0.05; q <= 1; q += 0.05) expect(segundaOrdem(q).T).toBeGreaterThan(segundaOrdem(q - 0.05).T);
  });
});
