import { describe, expect, it } from 'vitest';
import { colunasIguais, comprimentoRydberg, dados, desvioPontual, dobrar, elemento, energiaNivel, energiaSalto, FITA, isotoposDe, massaMedia, regiao, situacaoNuclideo, trajetoria } from './quimica-geral-05-modelos-atomicos';

describe('hidrogênio (Russell, vol. 1, p. 249–250)', () => {
  it('linhas de Balmer e a primeira de Lyman', () => {
    [[3, 656.1], [4, 486.0], [5, 433.9], [6, 410.1], [7, 396.9]].forEach(([n, nm]) => expect(comprimentoRydberg(n, 2)).toBeCloseTo(nm, 0));
    expect(comprimentoRydberg(2, 1)).toBeCloseTo(121.5, 1);
    expect(comprimentoRydberg(1, 2)).toBe(comprimentoRydberg(2, 1));
  });
  it('ionizar custa 13,6 eV e a energia do salto bate com hc/λ', () => {
    expect(energiaSalto(1, Infinity)).toBeCloseTo(13.6, 1);
    expect(energiaNivel(Infinity)).toBe(0);
    expect(energiaSalto(3, 2)).toBeCloseTo(dados.hidrogenio.hc_eV_nm / comprimentoRydberg(3, 2), 6);
  });
  it('maior salto = onda mais curta (controle: o contrário é falso)', () => {
    expect(comprimentoRydberg(6, 2)).toBeLessThan(comprimentoRydberg(3, 2));
    expect([regiao(121), regiao(486), regiao(1874)]).toEqual(['ultravioleta', 'visível', 'infravermelho']);
  });
  it('nível igual não emite', () => expect(() => comprimentoRydberg(2, 2)).toThrow());
});

describe('isótopos (CRC 84ª ed., p. 1-15)', () => {
  it.each(['Cl', 'Cu', 'Mg'])('a média ponderada de %s dá a massa atômica da tabela', (s) => {
    expect(Math.abs(massaMedia(isotoposDe(s)) - elemento(s).massa_atomica)).toBeLessThan(0.001);
  });
  it('controle: a média simples do cloro não serve', () => {
    const simples = massaMedia(isotoposDe('Cl').map((i) => ({ ...i, abundancia_pct: 50 })));
    expect(simples).toBeCloseTo(35.97, 2);
    expect(Math.abs(simples - elemento('Cl').massa_atomica)).toBeGreaterThan(0.5);
  });
  it('nuclídeos naturais', () => {
    expect([situacaoNuclideo(6, 6), situacaoNuclideo(6, 8), situacaoNuclideo(0, 3), situacaoNuclideo(2, 2)]).toEqual(['natural', 'fora-da-tabela', 'vazio', 'natural']);
  });
});

describe('partículas α', () => {
  it('carga pontual: o integrador acompanha a fórmula', () => {
    for (const b of [2, 6, 20]) expect(Math.abs(trajetoria(b, 0.5, 6, -3000, 3000).anguloGraus - desvioPontual(b, 6))).toBeLessThan(1.5);
  });
  it('passar mais longe do núcleo desvia menos; de frente, volta', () => {
    const a = [2, 6, 14, 40].map((b) => trajetoria(b, 3, 6).anguloGraus);
    expect([...a].sort((x, y) => y - x)).toEqual(a);
    expect(a[0]).toBeGreaterThan(90);
  });
  it('carga espalhada (Thomson): nenhum desvio grande', () => {
    for (let b = 1; b < 90; b += 4) expect(trajetoria(b, 80, 6).anguloGraus).toBeLessThan(8);
  });
});

describe('fita de Mendeleev', () => {
  it('está em ordem crescente de massa', () => {
    const m = FITA.map((c) => elemento(c.simbolo).massa_atomica);
    expect([...m].sort((a, b) => a - b)).toEqual(m);
  });
  it('só a dobra de 7 com duas vagas alinha as sete colunas', () => {
    expect(colunasIguais(dobrar(7, 2), 7)).toHaveLength(7);
    expect(colunasIguais(dobrar(7, 0), 7).length).toBeLessThan(7);
    for (const l of [5, 6, 8, 9]) for (const v of [0, 1, 2, 3]) expect(colunasIguais(dobrar(l, v), l).length).toBeLessThan(l);
  });
  it('as vagas têm massa entre o Ca e o As', () => {
    for (const s of dados.fita_mendeleev.vagas) {
      expect(elemento(s).massa_atomica).toBeGreaterThan(elemento('Ca').massa_atomica);
      expect(elemento(s).massa_atomica).toBeLessThan(elemento('As').massa_atomica);
    }
  });
});
