import { describe, it, expect } from 'vitest';
import { bicarbonatoAberto, hendersonHasselbalch, cargaLiquida, pontoIsoeletrico } from './bioquimica-01-agua-tampoes-aminoacidos';
import { gotaDeAcido, forcaRelativa, aguasPresas, lugaresDeAgua, distSegmento, CASCA, POR_CADEIA, CORREDORES, andarNoGel, peptideo, type V } from './bioquimica-01-figuras';

const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('sangue', () => {
  it('gota de 4 mM: fechado despenca, com o pulmão aberto quase não muda', () => {
    const s = gotaDeAcido({ hco3: 24, co2: 1.2 }, 4);
    expect(s).toEqual({ hco3: 20, co2: 5.2 });
    expect(hendersonHasselbalch(6.1, s.hco3 / s.co2)).toBeCloseTo(6.69, 2);
    expect(bicarbonatoAberto(4.8, s.hco3).pH).toBeCloseTo(7.32, 2);
    expect(bicarbonatoAberto(4.0, s.hco3).pH).toBeCloseTo(7.4, 2);
  });
});
describe('força entre íons', () => {
  it('20 vezes maior na proteína; um quarto no dobro da distância', () => {
    expect(forcaRelativa(0.4, 80)).toBeCloseTo(1);
    expect(forcaRelativa(0.4, 4)).toBeCloseTo(20);
    expect(forcaRelativa(0.8, 4)).toBeCloseTo(5);
  });
});
describe('água em volta das cadeias', () => {
  it('lugares ficam todos na casca', () => { for (const p of lugaresDeAgua({ x: 0, y: 0 })) expect(distSegmento(p, { x: 0, y: 0 })).toBeCloseTo(CASCA); });
  it('juntar solta água, e cada cadeia a mais solta mais', () => {
    const presas = (cs: { x: number; y: number }[]) => aguasPresas(cs).filter(Boolean).length;
    expect(presas([{ x: 0, y: 0 }, { x: 0, y: 200 }])).toBe(2 * POR_CADEIA);
    const duas = presas([{ x: 0, y: 0 }, { x: 0, y: 31 }]), tres = presas([{ x: 0, y: 0 }, { x: 0, y: 31 }, { x: 0, y: 62 }]);
    expect(duas).toBeLessThan(2 * POR_CADEIA);
    expect(3 * POR_CADEIA - tres).toBeGreaterThan(2 * POR_CADEIA - duas);
  });
});
describe('tira com gradiente de pH', () => {
  it('Asp, His, Lys e o tripeptídeo param no pI, de qualquer lado', () => {
    for (const c of CORREDORES.filter((k) => k.id !== 'Gly')) for (const ini of [2, 12]) {
      let pH = ini; for (let i = 0; i < 4000; i++) pH = andarNoGel(pH, c.grupos, 0.02);
      expect(Math.abs(pH - pontoIsoeletrico(c.grupos))).toBeLessThan(0.2);
    }
  });
  it('Gly para com carga quase nula longe do pI', () => {
    const g = CORREDORES.find((k) => k.id === 'Gly')!.grupos;
    let pH = 2; for (let i = 0; i < 4000; i++) pH = andarNoGel(pH, g, 0.02);
    expect(Math.abs(cargaLiquida(pH, g))).toBeLessThan(0.011);
    expect(pH).toBeLessThan(5);
  });
});
describe('peptídeo', () => {
  it('seis átomos no plano sem torção; φ e ψ não os tiram de lá', () => {
    const m = peptideo(70, 0, -40);
    for (const k of ['CA1', 'C', 'O', 'N', 'H', 'CA2'] as const) expect(m[k][2]).toBeCloseTo(0);
    expect(dist(m.C, m.N)).toBeCloseTo(1.32);
  });
  it('torcer ω tira o H e o Cα2 do plano sem esticar ligações', () => {
    const m = peptideo(0, 20, 0);
    expect(Math.abs(m.CA2[2])).toBeGreaterThan(0.3);
    expect(dist(m.N, m.CA2)).toBeCloseTo(1.45); expect(dist(m.CA2, m.R2)).toBeCloseTo(1.5);
  });
});
