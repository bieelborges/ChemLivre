import { describe, it, expect } from 'vitest';
import {
  R_ATM, R_J, leiGasIdeal, massaMolarPorDensidade, volumeMolar, pressaoParcialDalton, pressaoVaporAgua_mmHg, corrigirColetaSobreAgua,
  razaoEfusaoGraham, velocidadeRms, energiaCineticaMolar, pressaoVanDerWaals, zDoGasReal, volumesGasosos, massaMolar, gas, GASES,
  celsiusParaK, mmHgParaAtm, velocidadeRelativa,
} from './quimica-geral-04-gases-e-tcm';
import dados from '../data/quimica-geral-04-gases-e-tcm.json';

describe('constante R', () => {
  it('R em atm L/(mol K) bate com 0,082057 e com o CRC (0,0820578) a 5 algarismos', () => {
    expect(R_ATM).toBeCloseTo(0.082057, 5);
    expect(Math.abs(R_ATM - 0.0820578)).toBeLessThan(1e-6);
    expect(R_J).toBeCloseTo(8.314462618, 9);
  });
});

describe('gás ideal', () => {
  it('1 mol a 273,15 K e 1 atm ocupa 22,414 L', () => {
    expect(volumeMolar(273.15, 1)).toBeCloseTo(22.414, 3);
  });
  it('1 mol a 1 bar e 273,15 K ocupa 22,711 L (convenção IUPAC)', () => {
    expect(volumeMolar(273.15, 100000 / 101325)).toBeCloseTo(22.711, 2);
  });
  it('resolve cada variável e fecha o ciclo', () => {
    const v = leiGasIdeal({ p_atm: 2, n_mol: 1.5, t_K: 300 });
    expect(leiGasIdeal({ p_atm: 2, v_L: v.v_L, t_K: 300 }).n_mol).toBeCloseTo(1.5, 10);
    expect(leiGasIdeal({ p_atm: 2, v_L: v.v_L, n_mol: 1.5 }).t_K).toBeCloseTo(300, 8);
    expect(leiGasIdeal({ v_L: v.v_L, n_mol: 1.5, t_K: 300 }).p_atm).toBeCloseTo(2, 10);
  });
  it('Boyle e Charles: dobrar T a V fixo dobra p; dobrar p a T fixo reduz V à metade', () => {
    const a = leiGasIdeal({ v_L: 10, n_mol: 1, t_K: 250 }).p_atm;
    expect(leiGasIdeal({ v_L: 10, n_mol: 1, t_K: 500 }).p_atm).toBeCloseTo(2 * a, 10);
    const v = leiGasIdeal({ p_atm: 1, n_mol: 1, t_K: 300 }).v_L;
    expect(leiGasIdeal({ p_atm: 2, n_mol: 1, t_K: 300 }).v_L).toBeCloseTo(v / 2, 10);
  });
  it('controle plantado: T ≤ 0 K, dado faltando ou sobrando lança erro', () => {
    expect(() => leiGasIdeal({ p_atm: 1, v_L: 1, n_mol: 1, t_K: 0 })).toThrow();
    expect(() => leiGasIdeal({ p_atm: 1, v_L: 1, n_mol: 1, t_K: -5 })).toThrow();
    expect(() => leiGasIdeal({ p_atm: 1, v_L: 1 })).toThrow();
    expect(() => leiGasIdeal({ p_atm: 1, v_L: 1, n_mol: 1, t_K: 300 })).toThrow();
  });
});

describe('massa molar pela densidade (Russell Ex. 4.9, p. 186)', () => {
  it('fosfina 1,26 g/L a 50,0 °C e 747 mmHg dá ≈ 34,0 g/mol', () => {
    const M = massaMolarPorDensidade(1.26, mmHgParaAtm(747), celsiusParaK(50));
    expect(M).toBeCloseTo(34.0, 0);
    expect(Math.abs(M - massaMolar({ P: 1, H: 3 }))).toBeLessThan(0.2);
  });
});

describe('Dalton e coleta sobre água', () => {
  it('pressões parciais somam a total e seguem a fração molar', () => {
    const r = pressaoParcialDalton([{ id: 'N2', mols: 3 }, { id: 'O2', mols: 1 }], 2);
    expect(r.pressoesParciais_atm.N2).toBeCloseTo(1.5, 10);
    expect(r.pressoesParciais_atm.O2 + r.pressoesParciais_atm.N2).toBeCloseTo(2, 10);
  });
  it('pressão de vapor da água a 25 °C ≈ 23,76 mmHg (Russell, Tab. 4.4)', () => {
    expect(pressaoVaporAgua_mmHg(25)).toBeCloseTo(23.76, 1);
  });
  it('745 − 23,76 ≈ 721 mmHg (Russell Ex. 4.11, p. 190)', () => {
    expect(corrigirColetaSobreAgua(745, pressaoVaporAgua_mmHg(25))).toBeCloseTo(721.2, 1);
  });
  it('a pressão de vapor cresce com a temperatura', () => {
    const ts = dados.pressao_vapor_agua.pontos_kPa.map((x) => pressaoVaporAgua_mmHg(x.t_C));
    for (let i = 1; i < ts.length; i++) expect(ts[i]).toBeGreaterThan(ts[i - 1]);
  });
  it('controle plantado: temperatura fora da tabela e gás seco ≤ 0 lançam erro', () => {
    expect(() => pressaoVaporAgua_mmHg(22.5)).toThrow();
    expect(() => corrigirColetaSobreAgua(20, 23.76)).toThrow();
  });
  it('H₂ coletado: 240 mL, 752,0 mmHg total, 25 °C → ≈ 9,4 mmol de H₂ seco', () => {
    const pSeco = corrigirColetaSobreAgua(752, pressaoVaporAgua_mmHg(25));
    const n = leiGasIdeal({ p_atm: mmHgParaAtm(pSeco), v_L: 0.24, t_K: celsiusParaK(25) }).n_mol;
    expect(n * 1000).toBeCloseTo(9.4, 1);
  });
});

describe('Graham e teoria cinética', () => {
  it('gás X 0,279 vez mais lento que H₂ tem M ≈ 26,0 (Russell Ex. 4.12, p. 195)', () => {
    const MH2 = massaMolar({ H: 2 });
    expect(MH2 / (0.279 * 0.279)).toBeCloseTo(26.0, 0);
    expect(razaoEfusaoGraham(26.0, MH2)).toBeCloseTo(0.279, 2);
  });
  it('He efunde √(131,29/4,0026) ≈ 5,73 vezes mais rápido que Xe', () => {
    expect(razaoEfusaoGraham(massaMolar({ He: 1 }), massaMolar({ Xe: 1 }))).toBeCloseTo(5.728, 2);
  });
  it('tempo 2,55 vezes maior que o do Ne implica M ≈ 131 g/mol (xenônio)', () => {
    expect(2.55 ** 2 * massaMolar({ Ne: 1 })).toBeCloseTo(131.2, 0);
  });
  it('u_rms do N₂ a 300 K ≈ 517 m/s; dobra de T multiplica por √2', () => {
    const M = massaMolar({ N: 2 }) / 1000;
    expect(velocidadeRms(M, 300)).toBeCloseTo(517, 0);
    expect(velocidadeRms(M, 600) / velocidadeRms(M, 300)).toBeCloseTo(Math.SQRT2, 10);
  });
  it('mesma T: energia cinética molar igual para qualquer gás; He mais rápido que N₂', () => {
    expect(energiaCineticaMolar(300)).toBeCloseTo(3741.7, 0);
    expect(velocidadeRelativa(massaMolar({ He: 1 }), 300)).toBeCloseTo(1, 10);
    expect(velocidadeRelativa(massaMolar({ N: 2 }), 300)).toBeLessThan(1);
  });
  it('controle plantado: T ≤ 0 K ou M ≤ 0 lança erro', () => {
    expect(() => velocidadeRms(0.028, 0)).toThrow();
    expect(() => velocidadeRms(0, 300)).toThrow();
    expect(() => razaoEfusaoGraham(0, 10)).toThrow();
  });
});

describe('van der Waals (Atkins e de Paula, Tab. 1.6)', () => {
  it('CO₂ a 300 K em 0,10 L/mol: pressão real menor que a ideal e Z < 1', () => {
    const r = zDoGasReal('CO2', 0.1, 300);
    expect(r.p_real_atm).toBeLessThan(r.p_ideal_atm);
    expect(r.z).toBeLessThan(1);
  });
  it('He a 300 K em 0,05 L/mol: Z > 1 (domina o volume excluído)', () => {
    expect(zDoGasReal('He', 0.05, 300).z).toBeGreaterThan(1);
  });
  it('volume grande: van der Waals tende ao ideal (Z ≈ 1)', () => {
    expect(zDoGasReal('CO2', 500, 300).z).toBeCloseTo(1, 2);
  });
  it('a=0 e b=0 reproduz o gás ideal', () => {
    expect(pressaoVanDerWaals(2, 10, 300, 0, 0)).toBeCloseTo(leiGasIdeal({ v_L: 10, n_mol: 2, t_K: 300 }).p_atm, 10);
  });
  it('controle plantado: T ≤ 0 K, V ≤ nb e gás sem a, b lançam erro', () => {
    expect(() => pressaoVanDerWaals(1, 1, 0, 1, 0.04)).toThrow();
    expect(() => pressaoVanDerWaals(1, 0.04, 300, 1, 0.04)).toThrow();
    expect(() => pressaoVanDerWaals(1, 0.03, 300, 1, 0.04)).toThrow();
    expect(zDoGasReal('H2', 1, 300).z).toBeGreaterThan(1.0);
  });
});

describe('volumes gasosos (Gay-Lussac)', () => {
  const r = dados.reacoes_gasosas.find((x) => x.id === 'amonia')!;
  it('10 L de N₂ pedem 30 L de H₂ e dão 20 L de NH₃', () => {
    const v = volumesGasosos(r, { id: 'N₂', volume_L: 10 });
    expect(v['H₂']).toBeCloseTo(30, 10);
    expect(v['NH₃']).toBeCloseTo(20, 10);
  });
  it('controle plantado: espécie fora da reação e volume ≤ 0', () => {
    expect(() => volumesGasosos(r, { id: 'Ar', volume_L: 1 })).toThrow();
    expect(() => volumesGasosos(r, { id: 'N₂', volume_L: 0 })).toThrow();
  });
});

describe('dados', () => {
  it('todo gás tem massa molar calculável e, se tem a e b, ambos positivos', () => {
    for (const g of GASES) {
      expect(massaMolar(g.formula)).toBeGreaterThan(0);
      if (g.a_atm_dm6_mol2 != null) { expect(g.a_atm_dm6_mol2).toBeGreaterThan(0); expect(g.b_1e2_dm3_mol).toBeGreaterThan(0); }
    }
    expect(gas('Ar').a_atm_dm6_mol2).toBe(1.337);
  });
  it('tudo marcado revisao "ia" e valores sem fonte sinalizados', () => {
    expect(dados.revisao).toBe('ia');
    expect(JSON.stringify(dados)).not.toContain('[PENDENTE_FONTE]');
  });
});
