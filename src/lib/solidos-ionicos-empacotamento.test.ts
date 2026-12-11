// ============================================================
// solidos-ionicos-empacotamento.test.ts — o modelo geométrico reproduz o Miessler (5ª ed., 7.1.1, p. 216–218)?
// Controles plantados: (1) empilhar com a distância errada entre camadas (2r, esfera sobre esfera) NÃO pode
// dar 74%; (2) o ecc não pode ter octaédricas alinhadas (se tiver, a regra das letras está errada).
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  LIVRO,
  cavidadesEntre,
  cavidadesPorAtomo,
  empilhamentoPelaTerceira,
  fracaoOcupada,
  octaedricasAlinhadas,
  pontosDaCamada,
  raioDaCavidade,
  sequencia,
  vizinhos,
} from './solidos-ionicos-empacotamento';

describe('empilhamento compacto (Miessler, p. 216)', () => {
  it('ABA… é o ech e ABC… é o ecc', () => {
    expect(sequencia('ech', 4).join('')).toBe('ABAB');
    expect(sequencia('ecc', 6).join('')).toBe('ABCABC');
    expect(empilhamentoPelaTerceira('A')).toBe('ech');
    expect(empilhamentoPelaTerceira('C')).toBe('ecc');
  });
  it('número de coordenação 12 = 6 + 3 + 3 nos dois', () => {
    for (const t of ['ech', 'ecc'] as const) {
      const v = vizinhos(t);
      expect(v).toEqual({ abaixo: 3, mesmaCamada: 6, acima: 3, total: LIVRO.numeroDeCoordenacao });
    }
  });
  it('2 cavidades tetraédricas e 1 octaédrica por átomo', () => {
    for (const t of ['ech', 'ecc'] as const) {
      expect(cavidadesPorAtomo(t)).toEqual({ tetraedricas: LIVRO.tetraedricasPorAtomo, octaedricas: LIVRO.octaedricasPorAtomo });
    }
  });
  it('octaédricas alinhadas só no ech (Fig. 7.2)', () => {
    expect(octaedricasAlinhadas('ech')).toBe(true);
    expect(octaedricasAlinhadas('ecc')).toBe(false); // controle: se der true, as letras estão trocadas
  });
  it('cavidades entre A e B: tetraédricas sob B e sobre A; octaédrica em C', () => {
    const c = cavidadesEntre('A', 'B');
    expect(c.tetraedricas.map((x) => x.letra)).toEqual(['B', 'A']);
    expect(c.octaedrica.letra).toBe('C');
    expect(() => cavidadesEntre('A', 'A')).toThrow();
  });
});

describe('números do livro (p. 217)', () => {
  it('74% do volume ocupado', () => {
    expect(fracaoOcupada()).toBeCloseTo(LIVRO.fracaoOcupada, 2);
  });
  it('controle plantado: esfera sobre esfera (altura 2r) não dá 74%', () => {
    expect(Math.abs(fracaoOcupada(2) - LIVRO.fracaoOcupada)).toBeGreaterThan(0.1);
  });
  it('raios máximos: 0,225 r (tetraédrica) e 0,414 r (octaédrica)', () => {
    expect(raioDaCavidade('tetraedrica')).toBeCloseTo(LIVRO.raioTetraedrica, 3);
    expect(raioDaCavidade('octaedrica')).toBeCloseTo(LIVRO.raioOctaedrica, 3);
  });
  it('pontos da camada são finitos e dentro da janela com margem', () => {
    const pts = pontosDaCamada('B', 10, 8);
    expect(pts.length).toBeGreaterThan(10);
    expect(pts.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && x >= -1 && x <= 11 && y >= -1 && y <= 9)).toBe(true);
  });
});
