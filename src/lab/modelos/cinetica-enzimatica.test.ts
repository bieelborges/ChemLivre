import { describe, expect, it } from 'vitest';
import d from '../../data/lab/cinetica-enzimatica.json';
import { geradorAleatorio } from './instrumento';
import { ALFA, FOSFATO, KM, VMAX, absorbancia, ajustar, corAmarela, cruzamento, fracaoAmarela, naCubeta, ocupacao, produto, retaInicial, traco, v0DeInclinacao, velocidade } from './cinetica-enzimatica';

const SIM = d.simulacao;
const serie = (vols: number[], i: number, semente: number) => {
  const r = geradorAleatorio(semente);
  return vols.map((v) => {
    const s = naCubeta(SIM.estoque_pnpp_mM, v);
    const q = retaInicial(traco({ s, i, atividade: 1, pH: SIM.pH, fim: 60, passo: 2 }, r), 60);
    return { s, v0: v0DeInclinacao(q.b), r2: q.r2 };
  });
};

describe('fosfatase alcalina com pNPP', () => {
  it('a série cobre de 0,2 a 10 vezes Km, e o fosfato triplica o Km aparente', () => {
    expect(naCubeta(50, 20) / KM).toBeCloseTo(0.222, 2);
    expect(naCubeta(50, 900) / KM).toBeCloseTo(10, 6);
    expect(FOSFATO).toBeCloseTo(3.6, 6);
    expect(ALFA).toBeCloseTo(3, 6);
  });
  it('em [S] = Km a velocidade é metade de Vmáx', () => {
    expect(velocidade(KM, 0)).toBeCloseTo(VMAX / 2, 8);
    expect(velocidade(3 * KM, FOSFATO)).toBeCloseTo(VMAX / 2, 8);
  });
  it('p-nitrofenolato: amarelo em pH 9,8, quase todo protonado em pH 6', () => {
    expect(fracaoAmarela(9.8)).toBeGreaterThan(0.997);
    expect(fracaoAmarela(6)).toBeCloseTo(0.066, 2);
    expect(absorbancia(10)).toBeCloseTo(0.185, 2);
  });
  it('o substrato nunca passa do que havia, e o traço longo entorta', () => {
    const [p1, p15] = produto(1 / 3, 0, 1, [60, 900]);
    expect(p1 * 15).toBeGreaterThan(p15 * 1.12);
    expect(produto(0.05, 0, 1, [1e5])[0]).toBeCloseTo(50, 1);
  });
  it('recupera Km e Vmáx em menos de 5% com a semente da página, e fica perto com outras', () => {
    const erros = Array.from({ length: 30 }, (_, k) => {
      const q = ajustar(serie(SIM.volumes_a_uL, 0, k + 1))!;
      return [Math.abs(q.km / KM - 1), Math.abs(q.vmax / VMAX - 1)];
    });
    expect(Math.max(...erros.map((e) => e[0]))).toBeLessThan(0.1);
    expect(Math.max(...erros.map((e) => e[1]))).toBeLessThan(0.05);
    for (const p of serie(SIM.volumes_a_uL, 0, 2026)) expect(p.r2).toBeGreaterThan(0.99);
  });
  it('com fosfato as retas se cruzam no eixo vertical', () => {
    for (let k = 1; k <= 20; k++) {
      const a = ajustar(serie(SIM.volumes_a_uL, 0, k))!, c = ajustar(serie(SIM.volumes_b_uL, FOSFATO, k + 100))!;
      expect(Math.abs(cruzamento(a, c).x)).toBeLessThan(0.05);
      expect(Math.abs(c.km / a.km / ALFA - 1)).toBeLessThan(0.15);
    }
  });
  it('a lupa conta sempre 12 enzimas, e a cor vai do incolor ao amarelo', () => {
    for (const s of [0.3, 1.5, 15]) for (const i of [0, 3.6]) { const o = ocupacao(s, i); expect(o.comS + o.comI + o.livres).toBe(12); expect(o.livres).toBeGreaterThanOrEqual(0); }
    expect(ocupacao(1.5, 0)).toEqual({ comS: 6, comI: 0, livres: 6 });
    expect(corAmarela(0)).toBe('#eef4fa');
  });
});
