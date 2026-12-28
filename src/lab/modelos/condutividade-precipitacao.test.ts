import { describe, expect, it } from 'vitest';
import d from '../../data/lab/precipitacao-condutividade.json';
import { KPS, SOLUCOES, brilhoLampada, composicao, condutividade, duasRetas, misturar, parcelas, textoCondutividade, type PontoK } from './condutividade-precipitacao';

// contas de conferência do briefing: 100,0 mL de Ba(OH)2 0,0100 mol/L com H2SO4 0,100 mol/L
const beq = (v: number, kcl = 0) => ({ baoh2: 1, h2so4: 0.1 * v, kcl, V: 100 + v });
const curva = (passo: number, ini = 0, kcl = 0): PontoK[] =>
  Array.from({ length: Math.floor((14 - ini) / passo) + 1 }, (_, i) => {
    const v = ini + i * passo;
    const k = condutividade(beq(v, kcl));
    return { v, k, kc: (k * (100 + v)) / 100 };
  });

describe('Precipitação em tubos: Q contra Kps', () => {
  it('os três pares pedidos: AgCl, BaSO₄ e nada', () => {
    const [a, b, c] = d.simulacao.pares_pedidos.map(([x, y]) => misturar(x as never, y as never));
    expect(a.solido?.id).toBe('agcl');
    expect(a.solido!.Q).toBeCloseTo(2.5e-5, 9);
    expect(a.ions.filter((i) => !i.reage).map((i) => i.id).sort()).toEqual(['na', 'no3']);
    expect(b.solido?.id).toBe('baso4');
    expect(c.solido).toBeNull();
    expect(c.ions.every((i) => !i.reage)).toBe(true);
  });
  it('nos dez pares possíveis, só turvam os que juntam Ag⁺ com Cl⁻ ou Ba²⁺ com SO₄²⁻', () => {
    const turvos: string[] = [];
    SOLUCOES.forEach((a, i) => SOLUCOES.slice(i + 1).forEach((b) => { if (misturar(a.id, b.id).solido) turvos.push(`${a.id}+${b.id}`); }));
    expect(turvos).toEqual(['agno3+nacl', 'agno3+bacl2', 'bacl2+na2so4']);
    const ag = misturar('agno3', 'na2so4'); // pouco solúvel, mas diluído demais para turvar
    expect(ag.candidato!.id).toBe('ag2so4');
    expect(ag.candidato!.Q).toBeLessThan(ag.candidato!.Kps);
  });
});

describe('Ba(OH)₂ + H₂SO₄: condutividade', () => {
  it('começa em 5,2 mS/cm e quase zera em 10,00 mL', () => {
    expect(condutividade(beq(0))).toBeCloseTo(5.232, 2);
    expect(condutividade(beq(10))).toBeLessThan(0.01);
    expect(brilhoLampada(condutividade(beq(10)))).toBe(0);
    expect(brilhoLampada(condutividade(beq(0)))).toBe(1);
  });
  it('cai até o mínimo e sobe depois, com o mínimo em 10,00 ± 0,05 mL', () => {
    const c = curva(0.05);
    const min = c.reduce((m, p) => (p.k < m.k ? p : m));
    expect(Math.abs(min.v - 10)).toBeLessThanOrEqual(0.05);
    c.slice(1).forEach((p, i) => (p.v <= 10 ? expect(p.k).toBeLessThan(c[i].k) : expect(p.k).toBeGreaterThan(c[i].k)));
  });
  it('a composição respeita carga, massa e Kps', () => {
    for (const v of [0, 3, 9.9, 10, 10.1, 14]) {
      const { c, solido_mmol } = composicao(beq(v));
      expect(2 * c.Ba + c.H - 2 * c.SO4 - c.HSO4 - c.OH).toBeCloseTo(0, 8);
      expect(c.Ba * (100 + v) + solido_mmol).toBeCloseTo(1, 6);
      expect((c.SO4 + c.HSO4) * (100 + v) + solido_mmol).toBeCloseTo(0.1 * v, 6);
      if (solido_mmol > 0) expect(c.Ba * c.SO4 / KPS.baso4).toBeCloseTo(1, 4);
    }
    // cada SO₄²⁻ tira um Ba²⁺ e os dois H⁺ tiram dois OH⁻
    expect(composicao(beq(5)).solido_mmol).toBeCloseTo(0.5, 3);
    expect(composicao(beq(5)).c.OH * 105).toBeCloseTo(1, 3);
  });
  it('depois do ponto, quase toda a corrente é do H⁺, e parte do sulfato vira HSO₄⁻', () => {
    const { c } = composicao(beq(14));
    const p = parcelas(c);
    expect(p.H / Object.values(p).reduce((a, x) => a + x, 0)).toBeGreaterThan(0.75);
    expect(c.HSO4).toBeGreaterThan(0.1 * c.SO4);
  });
  it('as duas retas se cruzam em 10,00 ± 0,05 mL, também com a célula suja', () => {
    for (const passo of [0.05, 0.2, 1]) for (const kcl of [0, d.simulacao.kcl_na_celula_mmol]) {
      const r = duasRetas(curva(passo, 0, kcl))!;
      console.log(passo, kcl, r.v, r.k);
      expect(Math.abs(r.v - 10)).toBeLessThan(passo < 1 ? 0.05 : 0.12); // em jato, os pontos são poucos
    }
    expect(condutividade(beq(10, d.simulacao.kcl_na_celula_mmol))).toBeGreaterThan(d.simulacao.lampada_apaga_mS_cm);
  });
  it('os números dos cartões: HCl deixa 53%, Na₂SO₄ deixa 95%', () => {
    const l = d.literatura.condutividade_ionica.valores;
    expect((l.Ba + l.Cl) / (l.Ba + l.OH)).toBeCloseTo(0.53, 2);
    expect((l.Na + l.OH) / (l.Ba + l.OH)).toBeCloseTo(0.95, 2);
  });
  it('escreve como o visor', () => {
    expect(textoCondutividade(5.232)).toBe('5,23 mS/cm');
    expect(textoCondutividade(0.4567)).toBe('457 µS/cm');
  });
});
