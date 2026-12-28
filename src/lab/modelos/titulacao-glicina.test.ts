import { describe, expect, it } from 'vitest';
import d from '../../data/lab/titulacao-glicina.json';
import { PI, PK1, PK2, acharSalto, carga, fracoes, paraOndeAnda, phDaSolucao, phNoPatamar, pk1Corrigido, posicaoNaFita } from './titulacao-glicina';

// contas de conferência do briefing: 25,0 mL de glicina 0,100 + 25,0 mL de HCl 0,100, com NaOH 0,200 mol/L
const pH = (v: number, cl = 2.5) => phDaSolucao({ gly: 2.5, cl, na: 0.2 * v, V: 50 + v });
const curva = (passo: number, ini = 0) => Array.from({ length: Math.floor((25 - ini) / passo) + 1 }, (_, i) => ({ v: ini + i * passo, pH: pH(ini + i * passo) }));

describe('Modelo da titulação da glicina', () => {
  it('usa os pKa do Lehninger, e o pI é a média', () => {
    expect([PK1, PK2]).toEqual([d.literatura.lehninger.pK1, d.literatura.lehninger.pK2]);
    expect(PI).toBeCloseTo(5.97, 6);
    expect(carga(PI)).toBeCloseTo(0, 6);
  });
  it('1ª equivalência em 12,5 mL (pH = pI); pK₂ em 18,75 mL; pH 11 perto de 25 mL', () => {
    expect(pH(12.5)).toBeCloseTo(5.97, 1);
    expect(pH(18.75)).toBeCloseTo(9.6, 2);
    expect(pH(25)).toBeGreaterThan(11);
    expect(pH(24)).toBeLessThan(11);
  });
  it('o pH respeita o balanço de carga e só sobe com a base', () => {
    let ant = -1;
    for (let v = 0; v <= 30; v += 0.25) {
      const p = pH(v);
      expect(p).toBeGreaterThan(ant);
      ant = p;
      const h = 10 ** -p;
      expect((h - 1e-14 / h) * (50 + v) + 2.5 * carga(p) + 0.2 * v - 2.5).toBeCloseTo(0, 6);
    }
  });
  it('no meio do 1º patamar o pH fica acima de pK₁; a correção devolve 2,34', () => {
    const p = pH(6.25);
    expect(p - PK1).toBeGreaterThan(0.08);
    expect(pk1Corrigido(p, 2.5 / 56.25)).toBeCloseTo(PK1, 3);
    expect(pk1Corrigido(1, 0.05)).toBeNull();
  });
  it('sem HCl a curva começa perto do pI e o 1º patamar não aparece', () => {
    expect(pH(0, 0)).toBeGreaterThan(5.8);
    expect(pH(0, 0)).toBeLessThan(6.2);
  });
  it('acha o salto com passo de uma gota, em qualquer alinhamento das gotas', () => {
    for (const ini of [0, 0.01, 0.025, 0.04]) {
      const s = acharSalto(curva(0.05, ini))!;
      expect(Math.abs(s.v - 12.5)).toBeLessThan(0.02);
      expect(Math.abs(s.pH - PI)).toBeLessThan(0.6); // uma gota muda ≈ 1 unidade: a leitura direta é pouco precisa
    }
    expect(Math.abs(acharSalto(curva(0.05))!.pH - PI)).toBeLessThan(0.05);
    const grosso = acharSalto(curva(1, 0.3))!;
    expect(grosso.ate - grosso.de).toBeGreaterThan(d.simulacao.salto_maximo_pH);
  });
  it('patamar 2 lido na curva dá pK₂', () => {
    expect(phNoPatamar(curva(0.2), 18.75)!).toBeCloseTo(PK2, 2);
  });
  it('frações somam 1; no pI cerca de 1 em 4 mil é cátion; a fita segue a carga', () => {
    for (const p of [1, 2.34, 5.97, 9.6, 12]) expect(fracoes(p).reduce((a, x) => a + x, 0)).toBeCloseTo(1, 9);
    expect(1 / fracoes(PI)[0]).toBeGreaterThan(3500);
    expect(1 / fracoes(PI)[0]).toBeLessThan(4500);
    expect(d.simulacao.fita_pH.map(paraOndeAnda)).toEqual(['catodo', 'parado', 'anodo']);
    expect(posicaoNaFita(1)).toBeLessThan(-0.9); // cátodo (−) fica em −1
    expect(Math.abs(posicaoNaFita(6))).toBeLessThan(0.01);
    expect(posicaoNaFita(11)).toBeGreaterThan(0.9);
  });
});
