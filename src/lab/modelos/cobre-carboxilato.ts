// ============================================================
// cobre-carboxilato.ts — modelos puros da bancada I-3 (citrato de cobre(II)).
// Estequiometria e limitante, rendimento, água de hidratação por perda de massa,
// gravimetria de Cu como CuO (fator gravimétrico, % Cu) e comparação com a fórmula proposta.
// Fórmula geral testada: Cu_n(C6H(8−2n)O7)·xH2O, com n = 1 ou 2 Cu por citrato
// (n = 1: citrato com 2 H ainda ligados; n = 2: o OH do citrato também desprotonado).
// Quantidades vêm de src/data/lab/carboxilatos-cobre-bancada.json (provisórias, [PENDENTE_FONTE]).
// ============================================================
import dados from '../../data/lab/carboxilatos-cobre-bancada.json';
import { limitante, massaMolar, mols, rendimento, type Composicao } from './sintese';
import { regressaoLinear } from './espectro';
import { cicloMassaConstante, sequenciaSecagem } from './formula-hidratacao';

export const PESOS = dados.massas_atomicas as unknown as Record<string, number>;
export { rendimento, cicloMassaConstante, sequenciaSecagem };

export const MM = {
  Cu: PESOS.Cu,
  CuO: massaMolar({ Cu: 1, O: 1 }, PESOS),
  agua: massaMolar({ H: 2, O: 1 }, PESOS),
  citrico: massaMolar({ C: 6, H: 8, O: 7 }, PESOS), // H3C6H5O7 anidro
  cuSO4_5H2O: massaMolar({ Cu: 1, S: 1, O: 9, H: 10 }, PESOS),
  NaOH: massaMolar({ Na: 1, O: 1, H: 1 }, PESOS),
};

/** Composição de Cu_n(C6H(8−2n)O7)·xH2O. */
export function composicaoCitrato(nCu: number, x: number): Composicao {
  if (nCu < 1 || nCu > 2) throw new RangeError('O citrato só tem 2 H ácidos (n = 1) ou 1 H a mais no OH (n = 2) para trocar por Cu²⁺.');
  return { Cu: nCu, C: 6, H: 8 - 2 * nCu + 2 * x, O: 7 + x };
}
export const massaMolarCitrato = (nCu: number, x: number) => massaMolar(composicaoCitrato(nCu, x), PESOS);

/** Fração mássica de Cu prevista. */
export const fracaoCuPrevista = (nCu: number, x: number) => (nCu * MM.Cu) / massaMolarCitrato(nCu, x);
/** Fração mássica de água prevista. */
export const fracaoAguaPrevista = (nCu: number, x: number) => (x * MM.agua) / massaMolarCitrato(nCu, x);
/** Fração mássica de CuO que sobra na calcinação. */
export const fracaoCuOPrevista = (nCu: number, x: number) => (nCu * MM.CuO) / massaMolarCitrato(nCu, x);

/** Fator gravimétrico Cu/CuO (g de Cu por g de CuO). */
export const fatorGravimetrico = MM.Cu / MM.CuO;

/** Volume de base (mL) para neutralizar os 3 H⁺ do ácido cítrico: 3·n/c. */
export const volumeNaOH_mL = (mAcido_g: number, c_mol_L: number) => ((3 * mols(mAcido_g, MM.citrico)) / c_mol_L) * 1000;

export interface EntradaSintese {
  mAcido_g: number;
  nCu_mol: number;
  /** Cu por citrato no produto */
  nCuPorCitrato: number;
  /** águas de hidratação no produto */
  x: number;
}
/** Limitante e massa teórica: n Cu²⁺ + 1 citrato → 1 produto. */
export function teoricoSintese(e: EntradaSintese) {
  const nAcido = mols(e.mAcido_g, MM.citrico);
  const lim = limitante([
    { nome: 'ácido cítrico', n: nAcido, coef: 1 },
    { nome: 'Cu²⁺', n: e.nCu_mol, coef: e.nCuPorCitrato },
  ]);
  const nProduto = lim.n / lim.coef;
  const mm = massaMolarCitrato(e.nCuPorCitrato, e.x);
  return { nAcido, nCu: e.nCu_mol, limitante: lim.nome, nProduto, mmProduto: mm, teorico_g: nProduto * mm, mCuSO4_g: e.nCu_mol * MM.cuSO4_5H2O };
}

/** Água de hidratação: fração perdida (m0 − m)/m0 e águas por fórmula, dada a massa molar do sal anidro. */
export const fracaoAguaMedida = (m0_g: number, mFinal_g: number) => (m0_g - mFinal_g) / m0_g;
export const aguasPorPerdaDeMassa = (f: number, mmAnidro: number) => (f * mmAnidro) / (MM.agua * (1 - f));

/** % Cu de UMA calcinação: 100·m(CuO)·F / m(amostra). */
export const percentCuPorCuO = (mAmostra_g: number, mCuO_g: number) => (100 * mCuO_g * fatorGravimetrico) / mAmostra_g;

export interface PontoCalcinacao { amostra_g: number; cuo_g: number }
/** Reta m(CuO) × m(amostra) (várias massas): a inclinação é a fração de CuO; daí %Cu = 100·F·inclinação. */
export function gravimetriaPorReta(p: PontoCalcinacao[]) {
  const reta = regressaoLinear(p.map((q) => ({ x: q.amostra_g, y: q.cuo_g })));
  return { reta, fracaoCuO: reta.inclinacao, percentCu: 100 * fatorGravimetrico * reta.inclinacao };
}

export interface Avaliacao { desvioCu: number; desvioAgua: number; confere: boolean }
/** Compara a fórmula proposta com os dois dados medidos (fração de Cu e de água). */
export function avaliarFormula(nCu: number, x: number, wCu: number, fAgua: number, tol = 0.03): Avaliacao {
  const desvioCu = (fracaoCuPrevista(nCu, x) - wCu) / wCu;
  const desvioAgua = x === 0 && fAgua < 1e-6 ? 0 : (fracaoAguaPrevista(nCu, x) - fAgua) / fAgua;
  return { desvioCu, desvioAgua, confere: Math.abs(desvioCu) <= tol && Math.abs(desvioAgua) <= tol };
}

/** Melhor fórmula (n de 1 a 2, x de 0 a xMax) pelos dois dados. */
export function melhorFormula(wCu: number, fAgua: number, xMax = 8) {
  let melhor = { nCu: 0, x: 0, erro: Infinity };
  for (let n = 1; n <= 2; n++) for (let x = 0; x <= xMax; x++) {
    const a = avaliarFormula(n, x, wCu, Math.max(fAgua, 1e-9));
    const erro = Math.hypot(a.desvioCu, a.desvioAgua);
    if (erro < melhor.erro) melhor = { nCu: n, x, erro };
  }
  return melhor;
}
