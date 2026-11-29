// ============================================================
// tom-orbitais.test.ts — confere as FORMAS dos orbitais.
// Não há livro a reproduzir número a número: o que se confere é a
// matemática que qualquer livro descreve (nós, fases, simetria).
// Ex.: Miessler, 5ª ed., p. 118–121 (σ, σ*, π, π* a partir de s e p).
// ============================================================
import { describe, expect, it } from 'vitest';
import { lobulos, corte, orbital, ORBITAIS, hibridoSPn, isosuperficie, MEIA_DISTANCIA, caminhoSVG, type Malha } from './tom-orbitais';

/** Aplica um teste a cada vértice da malha. */
const todos = (m: Malha, ok: (x: number, y: number, z: number) => boolean) => {
  for (let i = 0; i < m.posicoes.length; i += 3) if (!ok(m.posicoes[i], m.posicoes[i + 1], m.posicoes[i + 2])) return false;
  return true;
};

describe('malhas 3D (isosuperfície por tetraedros)', () => {
  it('cada vértice está mesmo sobre a superfície |ψ| = limite (erro < 20% numa grade de 40)', () => {
    for (const tipo of ['2pz', '3dxy', 'σ2p']) {
      const l = lobulos(tipo, 40);
      const f = orbital(tipo).f;
      expect(l.positivo.triangulos).toBeGreaterThan(100);
      expect(todos(l.positivo, (x, y, z) => Math.abs(f(x, y, z) - l.iso) / l.iso < 0.2), tipo).toBe(true);
      expect(todos(l.negativo, (x, y, z) => Math.abs(-f(x, y, z) - l.iso) / l.iso < 0.2), tipo).toBe(true);
    }
  });
  it('1s: uma fase só (nenhum lóbulo negativo)', () => {
    const l = lobulos('1s', 24);
    expect(l.positivo.triangulos).toBeGreaterThan(0);
    expect(l.negativo.triangulos).toBe(0);
  });
  it('2s: nó radial em r = 2a₀ (dentro +, casca de fora −)', () => {
    const l = lobulos('2s', 36);
    expect(todos(l.positivo, (x, y, z) => Math.hypot(x, y, z) < 2)).toBe(true);
    expect(todos(l.negativo, (x, y, z) => Math.hypot(x, y, z) > 2)).toBe(true);
  });
  it('2p_z: plano nodal xy (fase + em z > 0, − em z < 0)', () => {
    const l = lobulos('2pz', 30);
    expect(todos(l.positivo, (_x, _y, z) => z > 0)).toBe(true);
    expect(todos(l.negativo, (_x, _y, z) => z < 0)).toBe(true);
  });
  it('3d_z²: os lóbulos + ficam dentro do cone nodal (3z² > r²) e o anel − fora dele', () => {
    const l = lobulos('3dz2', 36);
    expect(todos(l.positivo, (x, y, z) => 3 * z * z > x * x + y * y + z * z)).toBe(true);
    expect(todos(l.negativo, (x, y, z) => 3 * z * z < x * x + y * y + z * z)).toBe(true);
  });
  it('σ*2p: plano nodal entre os núcleos (cada fase de um lado)', () => {
    const l = lobulos('σ*2p', 36);
    expect(todos(l.positivo, (_x, _y, z) => z > 0)).toBe(true);
    expect(todos(l.negativo, (_x, _y, z) => z < 0)).toBe(true);
  });
  it('π2p: plano nodal que contém o eixo (fase + em x > 0)', () => {
    const l = lobulos('π2p', 36);
    expect(todos(l.positivo, (x) => x > 0)).toBe(true);
  });
  it('π*2p: dois planos nodais (o do π e um entre os núcleos)', () => {
    const l = lobulos('π*2p', 36);
    expect(todos(l.positivo, (x, _y, z) => x * z < 0)).toBe(true);
    expect(todos(l.negativo, (x, _y, z) => x * z > 0)).toBe(true);
  });
});

describe('ligante × antiligante (Miessler, p. 118–120)', () => {
  const centro = (f: (x: number, y: number, z: number) => number) => f(0, 0, 0);
  it('ligantes têm ψ ≠ 0 no meio da ligação; antiligantes σ têm ψ = 0 ali', () => {
    for (const t of ['σ1s', 'σ2s', 'σ2p']) expect(Math.abs(centro(ORBITAIS[t].f)), t).toBeGreaterThan(1e-3);
    for (const t of ['σ*1s', 'σ*2s', 'σ*2p']) expect(Math.abs(centro(ORBITAIS[t].f)), t).toBeLessThan(1e-12);
  });
  it('CONTROLE PLANTADO: pz(A) + pz(B), com os dois pz para +z, NÃO é ligante (zero no meio)', () => {
    const d = MEIA_DISTANCIA;
    const pz = ORBITAIS['2pz'].f;
    const errado = (x: number, y: number, z: number) => pz(x, y, z + d) + pz(x, y, z - d);
    expect(Math.abs(centro(errado))).toBeLessThan(1e-12); // seria o σ*, não o σ
  });
});

describe('híbridos (TLV)', () => {
  it('spⁿ aponta para u: lóbulo grande para a frente, pequeno para trás', () => {
    for (const n of [1, 2, 3] as const) {
      const f = hibridoSPn(n, [1, 0, 0]);
      expect(f(3, 0, 0)).toBeGreaterThan(Math.abs(f(-3, 0, 0)));
    }
  });
  it('a malha do sp³ sai com as duas fases', () => {
    const f = hibridoSPn(3, [1, 0, 0]);
    const m = isosuperficie(f, 10, 28, 0.004, 1);
    expect(m.triangulos).toBeGreaterThan(50);
  });
});

describe('versão leve (corte no plano)', () => {
  it('2p_z no plano xz: contorno sobre |ψ| = limite, uma marca + e uma −', () => {
    const c = corte('2pz', 100);
    const f = orbital('2pz').f;
    expect(c.fases.map((x) => x.sinal).sort()).toEqual([-1, 1]);
    for (const fase of c.fases) for (const l of fase.linhas) for (const [u, v] of l) expect(Math.abs(Math.abs(f(u, 0, v)) - c.iso) / c.iso).toBeLessThan(0.1);
    expect(c.marcas.map((m) => m.sinal).sort()).toEqual([-1, 1]);
  });
  it('2p_y usa o plano yz (no plano xz ele seria zero)', () => {
    expect(orbital('2py').plano).toBe('yz');
    expect(corte('2py', 60).fases.length).toBe(2);
  });
  it('apelidos do contrato: s, p, d, sigma, pi', () => {
    expect(['s', 'p', 'd', 'sigma', 'pi'].map((t) => orbital(t).id)).toEqual(['2s', '2pz', '3dz2', 'σ2p', 'π2p']);
  });
  it('o caminho SVG é fechado e com v para cima', () => {
    const c = corte('2pz', 60);
    const pos = c.fases.find((f) => f.sinal === 1)!;
    const d = caminhoSVG(pos, 10);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    // fase + (z > 0) fica em cima: y da tela negativo
    expect(pos.linhas[0].every(([, v]) => -v * 10 < 0)).toBe(true);
  });
});

describe('enrolamento dos triângulos (frente da face para fora)', () => {
  it('a normal geométrica de cada triângulo concorda com a normal do gradiente', () => {
    const m = lobulos('2pz', 30).positivo;
    const P = m.posicoes, Nn = m.normais;
    for (let t = 0; t < P.length; t += 9) {
      const u = [P[t + 3] - P[t], P[t + 4] - P[t + 1], P[t + 5] - P[t + 2]];
      const v = [P[t + 6] - P[t], P[t + 7] - P[t + 1], P[t + 8] - P[t + 2]];
      const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      expect(f[0] * (Nn[t] + Nn[t + 3] + Nn[t + 6]) + f[1] * (Nn[t + 1] + Nn[t + 4] + Nn[t + 7]) + f[2] * (Nn[t + 2] + Nn[t + 5] + Nn[t + 8])).toBeGreaterThanOrEqual(0);
    }
  });
});
