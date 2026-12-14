import { describe, expect, it } from 'vitest';
import d from '../../data/lab/carboxilatos-cobre-bancada.json';
import {
  MM, aguasPorPerdaDeMassa, avaliarFormula, fatorGravimetrico, fracaoAguaMedida, fracaoAguaPrevista, fracaoCuOPrevista,
  fracaoCuPrevista, gravimetriaPorReta, massaMolarCitrato, melhorFormula, percentCuPorCuO, rendimento, teoricoSintese,
  volumeNaOH_mL, cicloMassaConstante, sequenciaSecagem,
} from './cobre-carboxilato';

const R = d.sintese.reagentes;
const ENT = { mAcido_g: R[0].massa_g!, nCu_mol: R[2].n_mol!, nCuPorCitrato: 2, x: 2 };

describe('massas molares', () => {
  it('ácido cítrico ≈ 192,12; CuSO4·5H2O ≈ 249,68; CuO ≈ 79,545', () => {
    expect(MM.citrico).toBeCloseTo(192.124, 2);
    expect(MM.cuSO4_5H2O).toBeCloseTo(249.68, 1);
    expect(MM.CuO).toBeCloseTo(79.545, 2);
  });
  it('fator gravimétrico Cu/CuO ≈ 0,7989', () => expect(fatorGravimetrico).toBeCloseTo(0.7989, 4));
  it('Cu2(C6H4O7)·2H2O ≈ 351,2 g/mol', () => expect(massaMolarCitrato(2, 2)).toBeCloseTo(351.213, 2));
});

describe('estequiometria e limitante', () => {
  const T = teoricoSintese(ENT);
  it('o Cu²⁺ limita (0,024 mol < 2 × 0,01353 mol de ácido)', () => expect(T.limitante).toBe('Cu²⁺'));
  it('0,024 mol de CuSO4·5H2O pesam ≈ 5,99 g', () => expect(T.mCuSO4_g).toBeCloseTo(5.992, 2));
  it('teórico = 0,012 mol × M do produto', () => expect(T.teorico_g).toBeCloseTo(0.012 * massaMolarCitrato(2, 2), 4));
  it('com Cu em excesso o ácido limita', () => expect(teoricoSintese({ ...ENT, nCu_mol: 0.1 }).limitante).toBe('ácido cítrico'));
  it('base: 3 mol por mol de ácido (≈ 20,3 mL a 2 mol/L)', () => expect(volumeNaOH_mL(2.6, 2)).toBeCloseTo(20.30, 1));
  it('rendimento', () => expect(rendimento(3, 4)).toBeCloseTo(75, 6));
});

describe('água de hidratação por perda de massa', () => {
  it('fração medida e águas por fórmula voltam ao x de partida', () => {
    const f = fracaoAguaPrevista(2, 2);
    expect(fracaoAguaMedida(1, 1 - f)).toBeCloseTo(f, 12);
    expect(aguasPorPerdaDeMassa(f, massaMolarCitrato(2, 0))).toBeCloseTo(2, 6);
  });
  it('massa constante: diferença entre pesagens menor que a tolerância', () => {
    const seq = sequenciaSecagem(1, 0.9, 0.3, 8);
    expect(cicloMassaConstante(seq, d.simulacao.tolerancia_massa_constante_g)).toBeGreaterThan(0);
    expect(cicloMassaConstante(sequenciaSecagem(1, 0.9, 0.9, 3), 0.0005)).toBe(-1);
  });
});

describe('gravimetria de Cu como CuO', () => {
  it('uma calcinação: %Cu = 100·m(CuO)·F/m', () => {
    const m = 1, cuo = fracaoCuOPrevista(2, 2) * m;
    expect(percentCuPorCuO(m, cuo)).toBeCloseTo(100 * fracaoCuPrevista(2, 2), 8);
  });
  it('reta m(CuO) × m(amostra): R² > 0,99 e %Cu com erro < 5% (com ruído de balança)', () => {
    const w = fracaoCuOPrevista(2, 2);
    const ruido = [0.0002, -0.0002, 0.0001, -0.0001];
    const p = [0.6, 0.8, 1.0, 1.2].map((m, i) => ({ amostra_g: m, cuo_g: w * m + ruido[i] }));
    const g = gravimetriaPorReta(p);
    expect(g.reta.r2).toBeGreaterThan(0.99);
    const real = 100 * fracaoCuPrevista(2, 2);
    expect(Math.abs(g.percentCu - real) / real).toBeLessThan(0.05);
  });
});

describe('comparação com a fórmula proposta', () => {
  const w = fracaoCuPrevista(2, 2), f = fracaoAguaPrevista(2, 2);
  it('confere para a fórmula certa e reprova as vizinhas', () => {
    expect(avaliarFormula(2, 2, w, f).confere).toBe(true);
    expect(avaliarFormula(2, 3, w, f).confere).toBe(false);
    expect(avaliarFormula(1, 2, w, f).confere).toBe(false);
  });
  it('a busca devolve n = 2 e x = 2', () => {
    const m = melhorFormula(w, f);
    expect([m.nCu, m.x]).toEqual([2, 2]);
  });
  it('rejeita mais de 2 Cu por citrato', () => expect(() => massaMolarCitrato(3, 0)).toThrow(RangeError));
});
