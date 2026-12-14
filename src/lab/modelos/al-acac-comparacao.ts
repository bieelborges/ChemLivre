// ============================================================
// al-acac-comparacao.ts — [Al(acac)3] d⁰ × [Co(acac)3] d⁶ (octaédricos).
// EECC em unidades de Δo: −0,4 por elétron t2g e +0,6 por elétron eg (sem energia de emparelhamento).
// ============================================================
import dados from '../../data/lab/al-acac3-bancada.json';
import { MM } from './al-acac-sintese';

/** Ocupação t2g/eg de n elétrons d em octaedro (campo forte = baixo spin). */
export function ocupacaoOctaedrica(nd: number, baixoSpin: boolean): { t2g: number; eg: number; desemparelhados: number } {
  if (nd < 0 || nd > 10) throw new RangeError('n de elétrons d entre 0 e 10.');
  let t2g: number, eg: number;
  if (baixoSpin) { t2g = Math.min(nd, 6); eg = nd - t2g; }
  else if (nd <= 3) { t2g = nd; eg = 0; }
  else if (nd <= 5) { t2g = 3; eg = nd - 3; }
  else if (nd <= 8) { t2g = nd - 2; eg = 2; }
  else { t2g = 6; eg = nd - 6; }
  const nelet = (n: number, orb: number) => (n <= orb ? n : 2 * orb - n);
  return { t2g, eg, desemparelhados: nelet(t2g, 3) + nelet(eg, 2) };
}
export const eecc = (nd: number, baixoSpin: boolean) => {
  const o = ocupacaoOctaedrica(nd, baixoSpin);
  return -0.4 * o.t2g + 0.6 * o.eg;
};

export interface LinhaComparacao {
  id: string; formula: string; nd: number; baixoSpin: boolean; massaMolar: number;
  eecc_Do: number; desemparelhados: number; cor: string;
}
const MM_POR_ID: Record<string, number> = { Al: MM.AlAcac3, Co: MM.CoAcac3 };
export const COMPARACAO: LinhaComparacao[] = dados.comparacao.itens.map((i) => {
  const baixoSpin = i.n_d >= 4; // Co(III) d⁶ com acac: campo forte (baixo spin); d⁰ sem efeito
  return {
    id: i.id, formula: i.formula, nd: i.n_d, baixoSpin, massaMolar: MM_POR_ID[i.id],
    eecc_Do: eecc(i.n_d, baixoSpin), desemparelhados: ocupacaoOctaedrica(i.n_d, baixoSpin).desemparelhados, cor: i.cor,
  };
});
