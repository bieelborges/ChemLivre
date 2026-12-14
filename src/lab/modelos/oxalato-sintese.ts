// ============================================================
// oxalato-sintese.ts — estequiometria e rendimento do K3[Al(C2O4)3]·xH2O (funções puras).
// Reaproveita massaMolar/mols/limitante/rendimento de sintese.ts.
// Equação global (balanceada por contagem de átomos):
//   Al + 3 KOH + 3 H2C2O4 → K3[Al(C2O4)3] + 3/2 H2 + 3 H2O
// Quantidades vêm de src/data/lab/oxalato-aluminato-bancada.json (provisórias, [PENDENTE_FONTE]).
// ============================================================
import dados from '../../data/lab/oxalato-aluminato-bancada.json';
import { limitante, massaMolar, mols, rendimento, type Composicao } from './sintese';

export const PESOS = dados.massas_atomicas as unknown as Record<string, number>;

/** Composição do sal [K(2n−3)][Al(C2O4)n]·xH2O; n = oxalatos por Al (≥ 2), x = águas de hidratação. */
export function composicaoSal(nOx: number, x: number): Composicao {
  if (nOx < 2) throw new RangeError('Precisa de pelo menos 2 oxalatos por Al para a carga ser negativa.');
  return { K: 2 * nOx - 3, Al: 1, C: 2 * nOx, O: 4 * nOx + x, H: 2 * x };
}
export const massaMolarSal = (nOx: number, x: number) => massaMolar(composicaoSal(nOx, x), PESOS);

/** Massas molares dos reagentes (g/mol). */
export const MM = {
  Al: PESOS.Al,
  KOH: massaMolar({ K: 1, O: 1, H: 1 }, PESOS),
  acidoAnidro: massaMolar({ H: 2, C: 2, O: 4 }, PESOS),
  acidoDiHidratado: massaMolar({ H: 6, C: 2, O: 6 }, PESOS),
  oxalatoDeSodio: massaMolar({ Na: 2, C: 2, O: 4 }, PESOS),
  oxalato: massaMolar({ C: 2, O: 4 }, PESOS), // íon C2O4²⁻
  agua: massaMolar({ H: 2, O: 1 }, PESOS),
};

export interface EntradaSintese {
  mAl_g: number;
  mKOH_g: number;
  mAcido_g: number;
  /** o ácido pesado é o di-hidratado? (a forma do artigo está [PENDENTE_FONTE]) */
  acidoDiHidratado: boolean;
  /** pureza do KOH (fração); 1 = puro */
  purezaKOH?: number;
  /** águas de hidratação assumidas no produto */
  xProduto: number;
}

/** Reagente limitante e massa teórica do produto (hidratado, com xProduto águas). */
export function teoricoSintese(e: EntradaSintese) {
  const nAl = mols(e.mAl_g, MM.Al);
  const nKOH = mols(e.mKOH_g * (e.purezaKOH ?? 1), MM.KOH);
  const nAcido = mols(e.mAcido_g, e.acidoDiHidratado ? MM.acidoDiHidratado : MM.acidoAnidro);
  const lim = limitante([
    { nome: 'Al', n: nAl, coef: 1 },
    { nome: 'KOH', n: nKOH, coef: 3 },
    { nome: 'ácido oxálico', n: nAcido, coef: 3 },
  ]);
  const nProduto = lim.n / lim.coef; // 1 mol de produto por mol de Al
  const mm = massaMolarSal(3, e.xProduto);
  return { nAl, nKOH, nAcido, limitante: lim.nome, nProduto, mmProduto: mm, teorico_g: nProduto * mm };
}

export { rendimento };
