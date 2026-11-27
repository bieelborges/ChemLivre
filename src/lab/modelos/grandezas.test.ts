// Testes da mesa de cálculo (npm run testar), com os números do artigo e dos catálogos.
import { describe, expect, it } from 'vitest';
import b from '../../data/lab/co-acac3-bancada.json';
import { composicao, converter, FORMULAS, isolar, massaMolarDetalhada, proporcao, resolver, sig, type Grandeza } from './grandezas';

const pesos = b.massas_atomicas as unknown as Record<string, number>;
const F = (id: string) => FORMULAS.find((f) => f.id === id)!;
const g = (simbolo: string, especie: string, valor: number, unidade: string, extra: Partial<Grandeza> = {}): Grandeza => ({ id: simbolo + especie, simbolo, especie, valor, unidade, ...extra });
const prop = (id: string) => b.propriedades_reagentes.lista.find((r) => r.id === id)!;

describe('Leitura de fórmulas e massa molar', () => {
  it('conta átomos com parênteses, colchetes, hidratos e subscritos', () => {
    expect(composicao('Co(NO3)2·6H2O')).toEqual({ Co: 1, N: 2, O: 12, H: 12 });
    expect(composicao('Na₃[Co(CO₃)₃]·3H₂O')).toEqual({ Na: 3, Co: 1, C: 3, O: 12, H: 6 });
    expect(composicao('[Co(C5H7O2)3]')).toEqual({ Co: 1, C: 15, H: 21, O: 6 });
  });
  it('M do Co(NO3)2·6H2O ≈ 291,03 g/mol (IUPAC/CIAAW)', () => {
    expect(massaMolarDetalhada('Co(NO3)2·6H2O', pesos).total).toBeCloseTo(291.03, 2);
  });
});

describe('Isolar e resolver', () => {
  it('n·M = m: isola qualquer uma das três', () => {
    expect(isolar(F('nmM'), 'n')).toEqual({ num: ['m'], den: ['M'] });
    expect(isolar(F('nmM'), 'm')).toEqual({ num: ['n', 'M'], den: [] });
    expect(isolar(F('nmM'), 'M')).toEqual({ num: ['m'], den: ['n'] });
  });
  it('29,1 g de Co(NO3)2·6H2O = 0,100 mol, e o g se cancela', () => {
    const r = resolver(F('nmM'), 'n', { m: g('m', 'X', 29.1, 'g'), M: g('M', 'X', 291.03, 'g/mol') });
    expect(r.valor).toBeCloseTo(0.1, 3);
    expect(r.unidadesCima.filter((t) => !t.cortado).map((t) => t.u)).toEqual(['mol']);
    expect(r.unidadesCima.some((t) => t.u === 'g' && t.cortado)).toBe(true);
  });
  it('converte mL em L antes de c = n/V', () => {
    const r = resolver(F('cnV'), 'c', { n: g('n', 'X', 0.001, 'mol'), V: g('V', 'balão', 25, 'mL') });
    expect(r.valor).toBeCloseTo(0.04, 6);
    expect(r.conversoes[0].para.valor).toBeCloseTo(0.025, 6);
  });
  it('3,0 g de acetilacetona ocupam ≈ 3,08 mL (ρ = 0,975 g/mL, catálogo)', () => {
    const rho = prop('acacH').rho_g_mL;
    const r = resolver(F('rhomV'), 'V', { m: g('m', 'acac', 3.0, 'g'), rho: g('ρ', 'acac', rho, 'g/mL') });
    expect(r.valor).toBeCloseTo(3.077, 3);
  });
  it('2,0 mL de HNO3 70% contêm ≈ 0,031 mol de HNO3 (≈ 3 por Co, como pede a equação)', () => {
    const h = prop('hno3');
    const msol = resolver(F('rhomV'), 'm', { rho: g('ρ', 'HNO3 70%', h.rho_g_mL, 'g/mL'), V: g('V', 'HNO3 70%', 2.0, 'mL') }).valor;
    const ms = resolver(F('w'), 'ms', { w: g('w', 'HNO3 70%', h.w_pct, '%'), msol: g('m', 'HNO3 70%', msol, 'g') }).valor;
    const n = resolver(F('nmM'), 'n', { m: g('m', 'HNO3', ms, 'g'), M: g('M', 'HNO3', massaMolarDetalhada('HNO3', pesos).total, 'g/mol') }).valor;
    expect(n).toBeCloseTo(0.0314, 3);
  });
  it('diluição: 5 mL de 10,0 mmol/L em balão de 25 mL dão 2,00 mmol/L', () => {
    const r = resolver(F('diluicao'), 'c2', { c1: g('c', 'X', 10, 'mmol/L'), V1: g('V', 'pipeta', 5, 'mL'), V2: g('V', 'balão', 25, 'mL') });
    expect(r.valor).toBeCloseTo(2, 10);
    expect(r.unidadesCima.filter((t) => t.cortado).map((t) => t.u)).toEqual(['mL']);
  });
  it('proporção 1:1 e 1:3 pela equação balanceada', () => {
    const coef = { 'Na₃[Co(CO₃)₃]': 1, Hacac: 3, 'HNO₃': 3, '[Co(acac)₃]': 1 };
    const f = proporcao(coef, '[Co(acac)₃]');
    expect(resolver(f, 'nB', { nA: g('n', 'Hacac', 0.03, 'mol') }, 1 / 3).valor).toBeCloseTo(0.01, 10);
    expect(f.especie('nB', { nA: g('n', 'água', 1, 'mol') })).toHaveProperty('erro');
  });
  it('recusa misturar substâncias em n = m/M', () => {
    expect(F('nmM').especie('n', { m: g('m', 'A', 1, 'g'), M: g('M', 'B', 1, 'g/mol') })).toHaveProperty('erro');
  });
  it('conversões e algarismos significativos', () => {
    expect(converter(70, '%', '1')).toBeCloseTo(0.7, 12);
    expect(sig(0.100003, 4)).toBe('0,1000');
    expect(sig(291.03, 4)).toBe('291,0');
  });
});
