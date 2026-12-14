// ============================================================
// al-acac-sintese.ts — estequiometria e rendimento do [Al(acac)3] (funções puras).
//   Al(NO3)3·9H2O + 3 Hacac + 3 NH3 → [Al(acac)3] + 3 NH4NO3 + 9 H2O
// Quantidades: src/data/lab/al-acac3-bancada.json (provisórias, [PENDENTE_FONTE]).
// ============================================================
import dados from '../../data/lab/al-acac3-bancada.json';
import { limitante, massaMolar, mols, rendimento } from './sintese';

export const PESOS = dados.massas_atomicas as unknown as Record<string, number>;

export const MM = {
  Al: PESOS.Al,
  nitratoNona: massaMolar({ Al: 1, N: 3, O: 9 + 9, H: 18 }, PESOS), // Al(NO3)3·9H2O
  Hacac: massaMolar({ C: 5, H: 8, O: 2 }, PESOS),
  AlAcac3: massaMolar({ Al: 1, C: 15, H: 21, O: 6 }, PESOS),
  CoAcac3: massaMolar({ Co: 1, C: 15, H: 21, O: 6 }, PESOS),
};

export const RHO_HACAC = dados.sintese.propriedades_Hacac.rho_g_mL;

export interface EntradaSintese {
  mSal_g: number;
  vHacac_mL: number;
}

/** Reagente limitante (a amônia é adicionada até pH 7–8, então não limita) e massa teórica. */
export function teoricoSintese(e: EntradaSintese) {
  const nAl = mols(e.mSal_g, MM.nitratoNona);
  const nHacac = mols(e.vHacac_mL * RHO_HACAC, MM.Hacac);
  const lim = limitante([
    { nome: 'Al(NO₃)₃·9H₂O', n: nAl, coef: 1 },
    { nome: 'acetilacetona', n: nHacac, coef: 3 },
  ]);
  const nProduto = lim.n / lim.coef;
  return { nAl, nHacac, limitante: lim.nome, nProduto, teorico_g: nProduto * MM.AlAcac3, razaoHacacPorAl: nHacac / nAl };
}

/** Mols de NH3 que a complexação total consome: 3 por Al (cada acac⁻ liberta 1 H⁺). */
export const nBaseEquivalente = (nAl: number) => 3 * nAl;
/** Volume (mL) de amônia de concentração c (mol/L) para neutralizar os H⁺ liberados. */
export const volumeBaseEquivalente = (nAl: number, cMolL: number) => (nBaseEquivalente(nAl) / cMolL) * 1000;

/** Recristalização: recupera uma fração do sólido (perda na água-mãe). */
export function recristalizar(massa_g: number, recuperacao: number) {
  if (recuperacao <= 0 || recuperacao > 1) throw new RangeError('Recuperação entre 0 e 1.');
  return massa_g * recuperacao;
}

export { rendimento };
