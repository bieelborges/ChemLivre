// ============================================================
// formula-hidratacao.ts — "fórmula a partir de dados" (funções puras).
// Dois dados experimentais: (1) fração mássica de oxalato, da permanganometria;
// (2) fração mássica de água, da perda de massa na estufa (massa constante).
// O aluno propõe n (oxalatos por Al) e x (águas); o modelo compara o previsto com o medido.
// ============================================================
import { MM, massaMolarSal, composicaoSal } from './oxalato-sintese';

/** Fração mássica de oxalato (C2O4²⁻) prevista para [K(2n−3)][Al(C2O4)n]·xH2O. */
export const fracaoOxalatoPrevista = (nOx: number, x: number) => (nOx * MM.oxalato) / massaMolarSal(nOx, x);
/** Fração mássica de água prevista. */
export const fracaoAguaPrevista = (nOx: number, x: number) => (x * MM.agua) / massaMolarSal(nOx, x);

/** Fração de oxalato medida: n(oxalato) · M(C2O4) / massa da amostra, com n(oxalato) = 2,5·c·V. */
export const fracaoOxalatoMedida = (nOxalato_mol: number, massaAmostra_g: number) => (nOxalato_mol * MM.oxalato) / massaAmostra_g;
/** Fração de água medida pela perda de massa: (m0 − mfinal)/m0. */
export const fracaoAguaMedida = (m0_g: number, mFinal_g: number) => (m0_g - mFinal_g) / m0_g;

/** Águas por fórmula a partir da fração de água, para um sal anidro de massa molar conhecida: x = f·M_anidro / (M_água·(1 − f)). */
export const aguasPorPerdaDeMassa = (f: number, mmAnidro: number) => (f * mmAnidro) / (MM.agua * (1 - f));

export interface Avaliacao {
  desvioOxalato: number; // relativo
  desvioAgua: number; // relativo
  confere: boolean;
}
/** Compara a fórmula proposta com os dados. `tol` é o desvio relativo aceito (didático: 3%). */
export function avaliarFormula(nOx: number, x: number, wOx: number, fAgua: number, tol = 0.03): Avaliacao {
  const desvioOxalato = (fracaoOxalatoPrevista(nOx, x) - wOx) / wOx;
  const desvioAgua = x === 0 && fAgua < 1e-6 ? 0 : (fracaoAguaPrevista(nOx, x) - fAgua) / fAgua;
  return { desvioOxalato, desvioAgua, confere: Math.abs(desvioOxalato) <= tol && Math.abs(desvioAgua) <= tol };
}

/** Procura a melhor fórmula (n de 2 a nMax, x de 0 a xMax) pelos dois dados. */
export function melhorFormula(wOx: number, fAgua: number, nMax = 4, xMax = 8) {
  let melhor = { nOx: 0, x: 0, erro: Infinity };
  for (let n = 2; n <= nMax; n++) {
    for (let x = 0; x <= xMax; x++) {
      const a = avaliarFormula(n, x, wOx, Math.max(fAgua, 1e-9));
      const erro = Math.hypot(a.desvioOxalato, a.desvioAgua);
      if (erro < melhor.erro) melhor = { nOx: n, x, erro };
    }
  }
  return melhor;
}
export { composicaoSal };

/** Sequência de pesagens ao secar: m_k = m_final + (m0 − m_final)·r^k (r = razão por ciclo; escolha didática). */
export function sequenciaSecagem(m0: number, mFinal: number, r: number, ciclos: number): number[] {
  return Array.from({ length: ciclos + 1 }, (_, k) => mFinal + (m0 - mFinal) * r ** k);
}
/** Primeiro ciclo cuja pesagem difere da anterior por menos que `tol` (g); −1 se não chegou. */
export function cicloMassaConstante(seq: number[], tol: number): number {
  for (let k = 1; k < seq.length; k++) if (Math.abs(seq[k] - seq[k - 1]) < tol) return k;
  return -1;
}
