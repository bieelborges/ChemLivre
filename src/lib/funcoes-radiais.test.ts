// Testes das funções radiais hidrogenoides (funcoes-radiais.ts).
// O que se confere é o que a MATEMÁTICA garante (não números de livro): área = 1, nós = n − ℓ − 1, e máximos e
// distâncias médias que têm forma fechada, e que a função geral reproduz a Tabela 2.4 do Miessler (p. 20), transcrita em
// src/data/funcoes-radiais.json (com o 2s normalizado: o impresso tem um fator 2 a mais).
import { describe, expect, it } from 'vitest';
import tabela from '../data/funcoes-radiais.json';
import {
  FONTE_RADIAL,
  areaTotal,
  integrar,
  lerOrbital,
  maximos,
  nosRadiais,
  picoPrincipal,
  probabilidadeDentro,
  probabilidadeRadial,
  radial,
  raioMedio,
} from './funcoes-radiais';

const TODOS = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p', '4d', '4f', '5s', '5d'].map(lerOrbital);

describe('normalização e nós', () => {
  it.each(TODOS)('$nome: a área sob P(r) vale 1 (o elétron está em algum lugar)', ({ n, l }) => {
    expect(areaTotal(n, l, 1)).toBeCloseTo(1, 5);
  });
  it('a área continua 1 com outra carga (Z = 3): o orbital só encolhe', () => {
    expect(areaTotal(2, 0, 3)).toBeCloseTo(1, 5);
  });
  it.each(TODOS)('$nome: tem n − ℓ − 1 nós radiais', ({ n, l }) => {
    expect(nosRadiais(n, l)).toHaveLength(n - l - 1);
  });
  it('o nó do 2s hidrogenoide fica em r = 2 a₀ (onde 2 − r = 0)', () => {
    expect(nosRadiais(2, 0)[0]).toBeCloseTo(2, 4);
  });
  it('controle plantado: uma função mal normalizada (sem o fator N) NÃO dá área 1', () => {
    const errada = (r: number) => r * r * ((2 - r) * Math.exp(-r / 2)) ** 2;
    expect(Math.abs(integrar(errada, 0, 60) - 1)).toBeGreaterThan(0.5);
  });
  it('recusa orbital impossível', () => {
    expect(() => lerOrbital('2d')).toThrow();
    expect(() => radial(2, 2, 1, 1)).toThrow();
  });
});

describe('formas fechadas (Z = 1)', () => {
  it('o máximo do 1s fica em r = a₀ e o do 2p em r = 4 a₀ (ℓ = n − 1: máximo em n² a₀ / Z)', () => {
    expect(picoPrincipal(1, 0).r).toBeCloseTo(1, 4);
    expect(picoPrincipal(2, 1).r).toBeCloseTo(4, 4);
    expect(picoPrincipal(3, 2).r).toBeCloseTo(9, 4);
  });
  it('o 2s tem dois máximos, em r = 3 − √5 ≈ 0,76 a₀ (o pico interno) e 3 + √5 ≈ 5,24 a₀ (o principal)', () => {
    const m = maximos(2, 0);
    expect(m).toHaveLength(2);
    expect(m[0].r).toBeCloseTo(3 - Math.sqrt(5), 4);
    expect(m[1].r).toBeCloseTo(3 + Math.sqrt(5), 4);
  });
  it('⟨r⟩ = (3n² − ℓ(ℓ+1)) / 2Z: o 2s fica, EM MÉDIA, mais longe (6 a₀) que o 2p (5 a₀)', () => {
    expect(raioMedio(2, 0)).toBeCloseTo(6, 4);
    expect(raioMedio(2, 1)).toBeCloseTo(5, 4);
    expect(raioMedio(3, 2)).toBeCloseTo(10.5, 4);
  });
  it('mas o 2s PENETRA: dentro de r = 1 a₀ há bem mais 2s que 2p (o pico pequeno interno)', () => {
    const s = probabilidadeDentro(2, 0, 1, 1);
    const p = probabilidadeDentro(2, 1, 1, 1);
    expect(s).toBeGreaterThan(5 * p);
  });
  it('com Z maior o orbital encolhe pelo fator Z (P(r) escala como Z · P₁(Zr))', () => {
    expect(probabilidadeRadial(2, 0, 3, 0.5)).toBeCloseTo(3 * probabilidadeRadial(2, 0, 1, 1.5), 10);
  });
  it('a fonte da figura cita a Tabela 2.4 (p. 20) e a ressalva do 2s, sem pendência', () => {
    expect(FONTE_RADIAL).toContain('Tabela 2.4 (p. 20)');
    expect(FONTE_RADIAL).toContain('2s');
    expect(FONTE_RADIAL).not.toContain('PENDENTE');
  });
});

describe('confere com a Tabela 2.4 do Miessler (src/data/funcoes-radiais.json)', () => {
  // a expressão 'js' do JSON (a0 = 1, s = Zr) vira uma função; ^ é potência
  const doJson = (js: string) => new Function('Z', 's', 'exp', 'sqrt', `return ${js.replace(/\^/g, '**')};`) as (Z: number, s: number, e: typeof Math.exp, q: typeof Math.sqrt) => number;
  for (const o of tabela.orbitais) {
    it(`${o.orbital}: |R(r)| igual ao da tabela (Z = 1 e Z = 3, vários r)`, () => {
      const f = doJson(o.js);
      for (const Z of [1, 3]) for (const r of [0.1, 0.7, 1.5, 3, 6, 11]) {
        expect(Math.abs(radial(o.n, o.l, Z, r))).toBeCloseTo(Math.abs(f(Z, Z * r, Math.exp, Math.sqrt)), 9);
      }
    });
  }
  it('controle plantado: o 2s COMO IMPRESSO (com o fator 2) não normaliza (área 4)', () => {
    const impresso = (r: number) => r * r * (2 * 2 ** -1.5 * (2 - r) * Math.exp(-r / 2)) ** 2;
    expect(integrar(impresso, 0, 80)).toBeCloseTo(4, 4);
  });
});
