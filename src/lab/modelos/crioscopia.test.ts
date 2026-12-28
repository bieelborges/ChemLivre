import { describe, expect, it } from 'vitest';
import d from '../../data/lab/crioscopia.json';
import { TF0, cruzamento, curva, massaMolar, molalidade, queda, quedaDiluida, retaEm } from './crioscopia';
import { geradorAleatorio } from './instrumento';

const M = d.literatura.naftaleno.M_g_mol;
const liso = () => 0.25; // cos(π/2) = 0: sem ruído

describe('crioscopia', () => {
  it('0,200 g de naftaleno em 20,0 g: b = 0,0780 e ΔT = 1,62 K', () => {
    const b = molalidade(0.2, M, 20);
    expect(b).toBeCloseTo(0.078, 4);
    expect(quedaDiluida(b)).toBeCloseTo(1.62, 2);
    expect(massaMolar(0.2, quedaDiluida(b), 20)).toBeCloseTo(M, 6);
    expect(queda(b) / quedaDiluida(b)).toBeGreaterThan(0.99);
  });
  it('solvente puro: desce, passa do ponto, volta e fica parado em 6,7 °C', () => {
    const c = curva({ b: 0, sobrefusao: 0.5, desvio: 0 }, liso);
    expect(Math.min(...c.pontos.filter((p) => p.t < 200).map((p) => p.T))).toBeLessThan(TF0 - 0.35);
    for (const p of c.pontos.filter((q) => q.t > c.congelou! + 60)) expect(p.T).toBeCloseTo(TF0, 1);
  });
  it('solução: segue caindo, e o líquido fica mais concentrado', () => {
    const c = curva({ b: 0.078, sobrefusao: 0.5, desvio: 0 }, liso);
    const T = (t: number) => c.pontos.find((p) => p.t === t)!.T;
    expect(T(279)).toBeGreaterThan(T(360) + 0.1);
    expect(T(360)).toBeGreaterThan(T(480) + 0.2);
    expect(c.solido.at(-1)!).toBeGreaterThan(0.25);
  });
  it('as duas retas devolvem o ponto; a reta do fim da curva, não', () => {
    const c = curva({ b: 0.078, sobrefusao: 0.5, desvio: 0 }, liso);
    const Tf = TF0 - queda(0.078), a = retaEm(c.pontos, c.congelou! - 40);
    expect(Math.abs(cruzamento(a, retaEm(c.pontos, c.congelou! + 70))!.T - Tf)).toBeLessThan(0.05);
    expect(cruzamento(a, retaEm(c.pontos, 450))!.T - Tf).toBeGreaterThan(0.15);
  });
  it('soluto demais: o gelo não chega a congelar', () => {
    expect(curva({ b: molalidade(0.9, M, 20), sobrefusao: 0.5, desvio: 0 }, geradorAleatorio(1)).congelou).toBeNull();
  });
});
