// Testes dos modelos da bancada 2 (oxalato de alumínio e potássio + permanganometria).
import { describe, expect, it } from 'vitest';
import dados from '../../data/lab/oxalato-aluminato-bancada.json';
import { MM, massaMolarSal, rendimento, teoricoSintese } from './oxalato-sintese';
import {
  E0MnO4, concentracaoKMnO4, curva, padronizar, padronizarPorReta, potencial, volumeEquivalente,
  volumeEquivalenteOxalatoDeSodio,
} from './permanganometria';
import {
  aguasPorPerdaDeMassa, avaliarFormula, cicloMassaConstante, fracaoAguaPrevista, fracaoOxalatoPrevista,
  melhorFormula, sequenciaSecagem,
} from './formula-hidratacao';

describe('estequiometria da síntese', () => {
  it('massas molares: oxalato de sódio 134,0 e K3[Al(C2O4)3]·3H2O ≈ 462,4', () => {
    expect(MM.oxalatoDeSodio).toBeCloseTo(134.0, 1);
    expect(massaMolarSal(3, 3)).toBeCloseTo(462.4, 1);
    expect(massaMolarSal(3, 0)).toBeCloseTo(408.3, 1);
  });
  it('limitante e teórico com as quantidades provisórias (ácido di-hidratado, KOH puro)', () => {
    const r = teoricoSintese({ mAl_g: 0.5, mKOH_g: 3.0, mAcido_g: 7.0, acidoDiHidratado: true, xProduto: 3 });
    expect(r.limitante).toBe('KOH'); // 3,0 g de KOH = 53,5 mmol < 3 × 18,5 mmol de Al
    expect(r.teorico_g).toBeCloseTo(r.nKOH / 3 * 462.4, 1);
    expect(rendimento(r.teorico_g * 0.72, r.teorico_g)).toBeCloseTo(72, 6);
  });
  it('a pureza menor do KOH diminui o teórico', () => {
    const base = { mAl_g: 0.5, mKOH_g: 3.0, mAcido_g: 7.0, acidoDiHidratado: true, xProduto: 3 };
    expect(teoricoSintese({ ...base, purezaKOH: 0.85 }).teorico_g).toBeLessThan(teoricoSintese(base).teorico_g);
  });
});

describe('permanganometria e padronização', () => {
  it('E° do MnO4-/Mn2+ vem do redox.json (≈ 1,50 V)', () => {
    expect(E0MnO4()).toBeGreaterThan(1.49);
    expect(E0MnO4()).toBeLessThan(1.51);
  });
  it('0,125 g de Na2C2O4: n(MnO4-) = 0,4·n(oxalato); V ≈ 19 mL para 0,0196 mol/L', () => {
    const v = volumeEquivalenteOxalatoDeSodio(0.125, 0.0196);
    expect(v).toBeCloseTo(19.04, 1);
    expect(concentracaoKMnO4(0.125, v)).toBeCloseTo(0.0196, 6);
  });
  it('a reta V × massa devolve a concentração (R² ≈ 1 sem ruído)', () => {
    const rep = [0.08, 0.1, 0.125, 0.15].map((m) => ({ massa_g: m, volume_mL: volumeEquivalenteOxalatoDeSodio(m, 0.0196) }));
    const r = padronizarPorReta(rep);
    expect(r.c).toBeCloseTo(0.0196, 6);
    expect(r.reta.r2).toBeGreaterThan(0.9999);
    expect(padronizar(rep).rsdPct).toBeLessThan(1e-6);
  });
  it('padronizar exige duas replicatas', () => {
    expect(() => padronizar([{ massa_g: 0.1, volume_mL: 15 }])).toThrow();
  });
});

describe('curva de titulação E × V', () => {
  const p = { nOxalato_mol: 0.125 / MM.oxalatoDeSodio, volumeInicial_mL: 38, cKMnO4: 0.0196, h: 0.84 };
  const veq = volumeEquivalente(p);
  it('é crescente, com salto no equivalente e potencial de equivalência entre os dois ramos', () => {
    const pts = curva(p, 1.5 * veq, 150);
    for (let i = 1; i < pts.length; i++) expect(pts[i].E).toBeGreaterThanOrEqual(pts[i - 1].E - 1e-9);
    const Eeq = potencial(p, veq);
    expect(potencial(p, veq * 0.999)).toBeLessThan(Eeq);
    expect(potencial(p, veq * 1.001)).toBeGreaterThan(Eeq);
    expect(potencial(p, 1.1 * veq) - potencial(p, 0.9 * veq)).toBeGreaterThan(0.8); // salto > 0,8 V
  });
  it('em meio mais ácido o ramo do MnO4- sobe (8 H+)', () => {
    expect(potencial({ ...p, h: 2 }, 1.2 * veq)).toBeGreaterThan(potencial({ ...p, h: 0.1 }, 1.2 * veq));
  });
});

describe('fórmula e água de hidratação', () => {
  const w = fracaoOxalatoPrevista(3, 3);
  const f = fracaoAguaPrevista(3, 3);
  it('frações do K3[Al(C2O4)3]·3H2O: ≈ 57% de oxalato e ≈ 11,7% de água', () => {
    expect(w).toBeCloseTo(0.571, 3);
    expect(f).toBeCloseTo(0.1169, 3);
  });
  it('a água pela perda de massa recupera x = 3', () => {
    expect(aguasPorPerdaDeMassa(f, massaMolarSal(3, 0))).toBeCloseTo(3, 6);
  });
  it('só (3, 3) confere dentro de 3% entre as fórmulas da grade', () => {
    const certos: string[] = [];
    for (let n = 2; n <= 4; n++) for (let x = 0; x <= 8; x++) if (avaliarFormula(n, x, w, f).confere) certos.push(`${n}-${x}`);
    expect(certos).toEqual(['3-3']);
    expect(melhorFormula(w * 1.01, f * 0.99)).toMatchObject({ nOx: 3, x: 3 });
  });
  it('secagem converge e a massa constante é detectada', () => {
    const seq = sequenciaSecagem(1, 0.883, 0.3, 8);
    expect(seq[8]).toBeCloseTo(0.883, 3);
    expect(cicloMassaConstante(seq, 0.0005)).toBeGreaterThan(0);
    expect(cicloMassaConstante([1, 0.9], 0.0005)).toBe(-1);
  });
});

describe('dados', () => {
  it('fontes da síntese conferidas em Bailar & Jones (1939) e revisao ia', () => {
    for (const r of dados.sintese.reagentes) { expect(r.fonte).toContain('Bailar'); expect(r.revisao).toBe('ia'); }
    expect(dados.padronizacao_kmno4.fonte).toMatch(/quantidades didáticas/);
    expect(dados.hidratacao.fonte).toMatch(/quantidades didáticas/);
  });
  it('o site não cita a disciplina', () => {
    expect(JSON.stringify(dados)).not.toMatch(/UFSC|QMC|5136/);
  });
});
