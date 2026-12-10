// Testes do modelo das figuras do módulo 2 (vsepr-figuras.ts).
// Os "controles plantados" são casos em que a resposta certa já é conhecida (ou que PRECISAM falhar):
// se o controle passar quando não devia, o teste está quebrado.
import { describe, expect, it } from 'vitest';
import {
  angulosDistintos,
  anguloReal,
  arranjoIdeal,
  arranjosPossiveis,
  contagem90,
  custo,
  ehOMelhor,
  energia,
  formatoDaBPT,
  passo,
  perfil,
  posicoesIniciais,
  relaxar,
  vizinhosA90,
} from './vsepr-figuras';

describe('repulsão entre pares: o equilíbrio bate com os ângulos ideais do vsepr.json', () => {
  for (const n of [2, 3, 4, 5, 6]) {
    it(`${n} pares`, () => {
      for (const semente of [1, 2, 3, 7, 11]) {
        const { pos } = relaxar(posicoesIniciais(n, semente));
        const obtidos = angulosDistintos(pos).map((a) => a.graus);
        const ideais = arranjoIdeal(n).angulosIdeais.map((g) => Math.round(g * 10) / 10);
        // cada ângulo obtido tem de ser um dos ideais (109,47 → 109,5 pelo arredondamento de 0,1°)
        for (const g of obtidos) expect(ideais.some((i) => Math.abs(i - g) <= 0.1)).toBe(true);
        // e todos os ideais aparecem
        for (const i of ideais) expect(obtidos.some((g) => Math.abs(i - g) <= 0.1)).toBe(true);
      }
    });
  }
  it('a energia só cai a cada passo', () => {
    let pos = posicoesIniciais(5, 4);
    let e = energia(pos);
    for (let k = 0; k < 50; k++) {
      pos = passo(pos).pos;
      const novo = energia(pos);
      expect(novo).toBeLessThanOrEqual(e + 1e-12);
      e = novo;
    }
  });
  it('controle plantado: o ponto de partida NÃO está em equilíbrio (senão a figura não teria o que mostrar)', () => {
    const ang = angulosDistintos(posicoesIniciais(4, 1)).map((a) => a.graus);
    expect(ang.some((g) => Math.abs(g - 109.5) <= 0.1)).toBe(false);
  });
  it('5 pares: 3 ângulos distintos (90°, 120°, 180°) com 6, 3 e 1 ocorrências', () => {
    const { pos } = relaxar(posicoesIniciais(5, 3));
    const a = angulosDistintos(pos);
    expect(a.map((x) => [x.graus, x.quantos])).toEqual([[90, 6], [120, 3], [180, 1]]);
  });
});

describe('ângulos reais × ideais (só vsepr.json)', () => {
  it('a série CH₄, NH₃, H₂O fecha o ângulo a cada par isolado', () => {
    const [a, b, c] = ['CH4', 'NH3', 'H2O'].map(anguloReal);
    expect([a.isolados, b.isolados, c.isolados]).toEqual([0, 1, 2]);
    expect(a.real).toBeGreaterThan(b.real);
    expect(b.real).toBeGreaterThan(c.real);
    expect(b.desvio).toBeLessThan(0);
    expect(c.real).toBeCloseTo(104.51, 2);
    expect(b.real).toBeCloseTo(106.7, 2);
    expect(b.pagina).toMatch(/9-20/);
    expect(c.pagina).toMatch(/9-19/);
  });
  it('CH₄ vem do NIST (o CRC não lista o ângulo) e o desvio é ~0', () => {
    const m = anguloReal('CH4');
    expect(m.metodo).toBe('NIST');
    expect(Math.abs(m.desvio)).toBeLessThan(0.01);
  });
  it('controle plantado: molécula inexistente ou sem ângulo falha', () => {
    expect(() => anguloReal('XYZ')).toThrow();
    expect(() => anguloReal('PCl5')).toThrow(); // PCl5: nenhuma das duas fontes lista ângulo
  });
});

describe('axial × equatorial na bipirâmide trigonal', () => {
  it('axial tem 3 vizinhos a 90°; equatorial, 2 (Miessler, p. 53)', () => {
    expect(vizinhosA90(0)).toHaveLength(3);
    expect(vizinhosA90(1)).toHaveLength(3);
    expect(vizinhosA90(2)).toHaveLength(2);
  });
  it('1 par isolado: equatorial (2 pi–pl) vence axial (3 pi–pl)', () => {
    expect(contagem90([0])).toEqual({ piPi: 0, piPl: 3 });
    expect(contagem90([2])).toEqual({ piPi: 0, piPl: 2 });
    expect(ehOMelhor([2])).toBe(true);
    expect(ehOMelhor([0])).toBe(false);
    expect(formatoDaBPT(1).geometria).toBe('gangorra');
  });
  it('2 pares (ClF₃): ax+eq tem pi–pi a 90° e é descartado; eq+eq vence ax+ax em pi–pl', () => {
    expect(contagem90([0, 2]).piPi).toBe(1);
    expect(contagem90([0, 1])).toEqual({ piPi: 0, piPl: 6 });
    expect(contagem90([2, 3])).toEqual({ piPi: 0, piPl: 4 });
    const melhores = arranjosPossiveis(2).filter(ehOMelhor);
    expect(melhores.every((a) => perfil(a).equatoriais === 2)).toBe(true);
    expect(formatoDaBPT(2).geometria).toBe('forma de T');
  });
  it('3 pares (XeF₂): os três no equador, nenhuma repulsão a 90° entre eles; molécula linear', () => {
    expect(contagem90([2, 3, 4])).toEqual({ piPi: 0, piPl: 6 });
    expect(ehOMelhor([2, 3, 4])).toBe(true);
    expect(formatoDaBPT(3).geometria).toBe('linear');
  });
  it('contagem de arranjos: C(5,1)=5, C(5,2)=10, C(5,3)=10', () => {
    expect([1, 2, 3].map((k) => arranjosPossiveis(k).length)).toEqual([5, 10, 10]);
    expect(custo([0, 2])).toBeGreaterThan(custo([2, 3])); // controle: o descartado custa mais
  });
});
