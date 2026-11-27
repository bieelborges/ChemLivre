// Testes do instrumento e da síntese (npm run testar), com os dados da bancada 1.
import { describe, expect, it } from 'vitest';
import b from '../../data/lab/co-acac3-bancada.json';
import { erroSemBranco, geradorAleatorio, incertezaRelativa, ler } from './instrumento';
import { limitante, massaMolar, mols, rendimento } from './sintese';

const e = b.espectrofotometro;
const p = { faixaNm: e.faixa_nm as [number, number], sT: e.ruido.sT, perdaReflexao: e.perda_por_reflexao.fracao };
const semRuido = { ...p, sT: 0 };
const pesos = b.massas_atomicas as unknown as Record<string, number>;

describe('Espectrofotômetro (Skoog, cap. 13)', () => {
  const ok = { lambdaNm: 595, zeroFeito: true, brancoFeito: true };
  it('sem ruído e com branco, lê a absorbância verdadeira', () => {
    const l = ler(0.5, ok, semRuido, geradorAleatorio(1));
    expect(l.ok && l.A).toBeCloseTo(0.5, 10);
  });
  it('sem o branco, soma a perda por reflexão (≈ 0,039)', () => {
    const l = ler(0.5, { ...ok, brancoFeito: false }, semRuido, geradorAleatorio(1));
    expect(l.ok && l.A - 0.5).toBeCloseTo(erroSemBranco(0.085), 10);
    expect(erroSemBranco(0.085)).toBeCloseTo(0.0386, 4);
  });
  it('sem o 0% T, não há leitura', () => {
    expect(ler(0.5, { ...ok, zeroFeito: false }, p, geradorAleatorio(1)).ok).toBe(false);
  });
  it('fora da faixa de 340–625 nm, não há leitura', () => {
    expect(ler(0.5, { ...ok, lambdaNm: 700 }, p, geradorAleatorio(1)).ok).toBe(false);
  });
  it('o ruído tem desvio próximo de 0,003 em T e repete com a mesma semente', () => {
    const r = geradorAleatorio(42);
    const Ts = Array.from({ length: 4000 }, () => {
      const l = ler(0.3, ok, p, r);
      return l.ok ? l.T : 0;
    });
    const m = Ts.reduce((s, x) => s + x, 0) / Ts.length;
    const sd = Math.sqrt(Ts.reduce((s, x) => s + (x - m) ** 2, 0) / (Ts.length - 1));
    expect(sd).toBeGreaterThan(0.0027);
    expect(sd).toBeLessThan(0.0033);
    const a = ler(0.3, ok, p, geradorAleatorio(7));
    const c = ler(0.3, ok, p, geradorAleatorio(7));
    expect(a).toEqual(c);
  });
  it('Eq. 13-13: a incerteza é mínima no meio da faixa (Tabela 13-4: T = 0,40 → ±0,82%)', () => {
    expect(100 * incertezaRelativa(0.4, 0.003)).toBeCloseTo(0.82, 2);
    expect(incertezaRelativa(0.95, 0.003)).toBeGreaterThan(incertezaRelativa(0.4, 0.003));
    expect(incertezaRelativa(0.01, 0.003)).toBeGreaterThan(incertezaRelativa(0.4, 0.003));
  });
});

describe('Síntese (Bauer e Drinkard, 1960)', () => {
  const nitrato = massaMolar({ Co: 1, N: 2, O: 6 + 6, H: 12 }, pesos); // Co(NO3)2·6H2O
  const intermediario = massaMolar({ Na: 3, Co: 1, C: 3, O: 9 + 3, H: 6 }, pesos); // Na3[Co(CO3)3]·3H2O
  const produto = massaMolar({ Co: 1, C: 15, H: 21, O: 6 }, pesos); // [Co(acac)3]
  const acacH = massaMolar({ C: 5, H: 8, O: 2 }, pesos);

  it('29,1 g de Co(NO3)2·6H2O são 0,100 mol, como no artigo', () => {
    expect(mols(29.1, nitrato)).toBeCloseTo(0.1, 3);
  });
  it('3,6 g do intermediário são ≈ 0,010 mol; 3,0 g de acetilacetona, ≈ 0,030 mol', () => {
    expect(mols(3.6, intermediario)).toBeCloseTo(0.01, 3);
    expect(mols(3.0, acacH)).toBeCloseTo(0.03, 3);
  });
  it('na proporção 1:3, o intermediário é o limitante', () => {
    const l = limitante([
      { nome: 'intermediário', n: mols(3.6, intermediario), coef: 1 },
      { nome: 'acetilacetona', n: mols(3.0, acacH), coef: 3 },
    ]);
    expect(l.nome).toBe('intermediário');
  });
  it('3,4 g de [Co(acac)3] correspondem a ≈ 95–96% do teórico (o artigo dá 95%)', () => {
    const teorico = mols(3.6, intermediario) * produto;
    expect(rendimento(3.4, teorico)).toBeGreaterThan(94.5);
    expect(rendimento(3.4, teorico)).toBeLessThan(96.5);
  });
});
