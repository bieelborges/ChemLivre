import { describe, it, expect } from 'vitest';
import dados from '../data/organica-02-alcanos-e-conformacao.json';
import {
  energiaPotencialEtano, energiaPotencialButano, nomeConformacaoButano, equilibrioConformacional,
  avaliarCadeirasCicloexano, valorA, contarIsomerosConstitucionaisAlcano, desvioAngularPlano, type Substituinte,
} from './organica-02-alcanos-e-conformacao';

describe('etano', () => {
  it('alternada 0, eclipsada 12 kJ/mol, 3 máximos por volta', () => {
    expect(energiaPotencialEtano(60)).toBeCloseTo(0, 10);
    expect(energiaPotencialEtano(0)).toBeCloseTo(12, 10);
    expect(energiaPotencialEtano(120)).toBeCloseTo(12, 10);
    expect(energiaPotencialEtano(360)).toBeCloseTo(12, 10);
  });
  it('12 = 3 × 4,0 (H/H)', () => {
    expect(3 * dados.etano.por_interacao_HH_kJ_mol).toBe(dados.etano.barreira_kJ_mol);
  });
});

describe('butano', () => {
  it('passa exatamente pelos quatro pontos críticos', () => {
    for (const p of dados.butano_pontos_criticos) expect(energiaPotencialButano(p.diedro_graus)).toBeCloseTo(p.energia_kJ_mol, 8);
  });
  it('é simétrica e periódica', () => {
    expect(energiaPotencialButano(300)).toBeCloseTo(energiaPotencialButano(60), 8);
    expect(energiaPotencialButano(-30)).toBeCloseTo(energiaPotencialButano(330), 8);
    expect(energiaPotencialButano(390)).toBeCloseTo(energiaPotencialButano(30), 8);
  });
  it('as somas de interações batem com os pontos', () => {
    const [c0, , c120] = dados.butano_pontos_criticos;
    expect(c0.energia_kJ_mol).toBe(11 + 2 * 4.0);
    expect(c120.energia_kJ_mol).toBe(2 * 6.0 + 4.0);
  });
  it('o mínimo global está perto de 180° e nenhum valor fica muito abaixo de zero', () => {
    let min = Infinity, arg = 0;
    for (let d = 0; d <= 360; d += 1) { const e = energiaPotencialButano(d); if (e < min) { min = e; arg = d; } }
    expect(Math.abs(arg - 180)).toBeLessThanOrEqual(1);
    expect(min).toBeGreaterThan(-0.5);
  });
  it('nomes das conformações', () => {
    expect(nomeConformacaoButano(180)).toBe('anti');
    expect(nomeConformacaoButano(60)).toBe('gauche');
    expect(nomeConformacaoButano(300)).toBe('gauche');
    expect(nomeConformacaoButano(0)).toBe('eclipsada CH₃/CH₃');
    expect(nomeConformacaoButano(120)).toBe('eclipsada CH₃/H');
    expect(nomeConformacaoButano(90)).toBe('intermediária');
  });
});

describe('equilíbrio conformacional', () => {
  it('metilciclo-hexano a 298,15 K: K ≈ 21,5 e ≈ 95,5 % equatorial', () => {
    const r = equilibrioConformacional(7.6, 298.15);
    expect(r.kEq).toBeGreaterThan(21);
    expect(r.kEq).toBeLessThan(22);
    expect(r.fracaoMaisEstavelPct).toBeCloseTo(95.6, 0);
    expect(r.fracaoMaisEstavelPct + r.fracaoMenosEstavelPct).toBeCloseTo(100, 10);
  });
  it('ΔE = 0 dá 50/50', () => {
    expect(equilibrioConformacional(0).fracaoMaisEstavelPct).toBeCloseTo(50, 10);
  });
  it('cresce com ΔE e cai com T', () => {
    expect(equilibrioConformacional(5).kEq).toBeLessThan(equilibrioConformacional(10).kEq);
    expect(equilibrioConformacional(5, 400).kEq).toBeLessThan(equilibrioConformacional(5, 250).kEq);
  });
});

const sub = (carbono: Substituinte['carbono'], face: Substituinte['face'], grupo = 'CH3'): Substituinte => ({ carbono, face, grupo });

describe('cadeiras do ciclo-hexano', () => {
  it('valor-A é 2 × Tab. 4.1', () => {
    expect(valorA('CH3')).toBeCloseTo(7.6, 10);
    expect(valorA('C(CH3)3')).toBeCloseTo(22.8, 10);
    expect(() => valorA('XYZ')).toThrow();
  });
  it('metilciclo-hexano: ΔE = 7,6; domina a cadeira com metil equatorial', () => {
    const r = avaliarCadeirasCicloexano([sub(1, 'acima')]);
    expect(r.deltaE_kJmol).toBeCloseTo(7.6, 10);
    expect(r.percentualDominante).toBeCloseTo(95.6, 0);
    const dom = r.conformeroDominante === 'A' ? r.cadeiraA : r.cadeiraB;
    expect(dom.posicoes[0].posicao).toBe('equatorial');
  });
  it('trans-1,2-dimetil: diequatorial 3,8 vs diaxial 15,2; ΔE = 11,4 (Fig. 4.16)', () => {
    const r = avaliarCadeirasCicloexano([sub(1, 'acima'), sub(2, 'abaixo')]);
    const energias = [r.cadeiraA.energia_kJmol, r.cadeiraB.energia_kJmol].sort((a, b) => a - b);
    expect(energias[0]).toBeCloseTo(3.8, 10);
    expect(energias[1]).toBeCloseTo(15.2, 10);
    expect(r.deltaE_kJmol).toBeCloseTo(11.4, 10);
  });
  it('cis-1,2-dimetil: as duas cadeiras têm a mesma energia (1 axial + 1 equatorial + gauche)', () => {
    const r = avaliarCadeirasCicloexano([sub(1, 'acima'), sub(2, 'acima')]);
    expect(r.deltaE_kJmol).toBe(0);
    expect(r.conformeroDominante).toBe('equivalentes');
    expect(r.cadeiraA.energia_kJmol).toBeCloseTo(7.6 + 3.8, 10);
  });
  it('trans-1,3: sempre um grupo axial; trans-1-isopropil-3-metil: ΔE = 1,6', () => {
    const r = avaliarCadeirasCicloexano([sub(1, 'acima', 'CH(CH3)2'), sub(3, 'abaixo')]);
    expect(r.deltaE_kJmol).toBeCloseTo(1.6, 10);
    for (const c of [r.cadeiraA, r.cadeiraB]) expect(c.posicoes.filter((p) => p.posicao === 'axial')).toHaveLength(1);
    const dom = r.conformeroDominante === 'A' ? r.cadeiraA : r.cadeiraB;
    expect(dom.posicoes.find((p) => p.grupo === 'CH(CH3)2')!.posicao).toBe('equatorial');
  });
  it('cis-1,3 pode ser diequatorial (menor energia 0); cis-1,4 e trans-1,4 seguem a regra', () => {
    const c13 = avaliarCadeirasCicloexano([sub(1, 'acima'), sub(3, 'acima')]);
    expect(Math.min(c13.cadeiraA.energia_kJmol, c13.cadeiraB.energia_kJmol)).toBe(0);
    const c14 = avaliarCadeirasCicloexano([sub(1, 'acima'), sub(4, 'acima')]);
    expect(c14.deltaE_kJmol).toBe(0);
    const t14 = avaliarCadeirasCicloexano([sub(1, 'acima'), sub(4, 'abaixo')]);
    expect(Math.min(t14.cadeiraA.energia_kJmol, t14.cadeiraB.energia_kJmol)).toBe(0);
  });
  it('o ring-flip preserva a face: cis continua cis (posições trocam todas)', () => {
    const r = avaliarCadeirasCicloexano([sub(1, 'acima', 'Cl'), sub(4, 'acima', 'CH3')]);
    r.cadeiraA.posicoes.forEach((p, i) => expect(p.posicao).not.toBe(r.cadeiraB.posicoes[i].posicao));
  });
  it('rejeita dois substituintes no mesmo carbono', () => {
    expect(() => avaliarCadeirasCicloexano([sub(1, 'acima'), sub(1, 'abaixo')])).toThrow();
  });
  it('todas as predefinições da tela calculam sem erro e têm ΔE ≥ 0', () => {
    for (const p of dados.predefinicoes_cicloexano) {
      const r = avaliarCadeirasCicloexano(p.subs as Substituinte[]);
      expect(r.deltaE_kJmol).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('isômeros e anéis', () => {
  it('alcanos C1–C7: 1, 1, 1, 2, 3, 5, 9', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(contarIsomerosConstitucionaisAlcano)).toEqual([1, 1, 1, 2, 3, 5, 9]);
    expect(() => contarIsomerosConstitucionaisAlcano(8)).toThrow();
  });
  it('desvio de Baeyer: 49,5° no ciclopropano; −10,5° no ciclo-hexano plano', () => {
    expect(desvioAngularPlano(60)).toBe(49.5);
    expect(desvioAngularPlano(120)).toBe(-10.5);
  });
  it('tensões totais: ciclopropano > ciclobutano > ciclopentano > ciclo-hexano', () => {
    const t = dados.aneis.map((a) => a.tensao_total_kJ_mol);
    expect(t).toEqual([...t].sort((a, b) => b - a));
  });
  it('nomenclatura: toda molécula tem exatamente uma cadeia e uma numeração corretas', () => {
    for (const m of dados.nomenclatura) {
      expect(m.cadeias.filter((c) => c.correta)).toHaveLength(1);
      expect(m.numeracoes.filter((c) => c.correta)).toHaveLength(1);
    }
  });
  it('a numeração correta tem o menor conjunto de localizadores (primeiro ponto de diferença)', () => {
    for (const m of dados.nomenclatura) {
      const [c, e] = [m.numeracoes.find((n) => n.correta)!, m.numeracoes.find((n) => !n.correta)!];
      const a = [...c.localizadores].sort((x, y) => x - y), b = [...e.localizadores].sort((x, y) => x - y);
      const i = a.findIndex((v, k) => v !== b[k]);
      expect(a[i]).toBeLessThan(b[i]);
    }
  });
});
