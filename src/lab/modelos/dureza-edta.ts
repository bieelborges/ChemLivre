// Modelo puro da bancada A-3: dureza da água com EDTA e Negro de Eriocromo T (EBT).
// A química vem de src/lib/analitica-volumetria-complexacao.ts (α4, K condicional, EBT); aqui entram só o balanço
// de Ca²⁺, Mg²⁺ e EDTA no erlenmeyer, a cor do EBT em cada volume e a conta da dureza.
import { alfa4Edta, coresEriocromo, cTLivreMisto, kmy, durezaMgCaCO3PorLitro, MM_CACO3 } from '../../lib/analitica-volumetria-complexacao';
import { misturarCor } from './titulacao-visual';

export { MM_CACO3, durezaMgCaCO3PorLitro };

export interface Frasco {
  /** volume do erlenmeyer antes do EDTA (alíquota + tampão), mL */
  v0_mL: number;
  /** volume de amostra/padrão pipetado, mL */
  vAliquota_mL: number;
  /** concentração total de Ca²⁺ e Mg²⁺ na alíquota, mol/L */
  cCa: number;
  cMg: number;
  /** Mg-EDTA (MgY²⁻) junto, em mmol: traz Mg²⁺ e EDTA em partes iguais */
  mgEdta_mmol: number;
  pH: number;
}

/** [Ca²⁺] e [Mg²⁺] livres (mol/L) depois de v mL de EDTA de concentração cEdta (K condicional = α4·K, Skoog-Fund8 Eq. 17.25). */
export function livresNoVolume(f: Frasco, cEdta: number, v: number): { ca: number; mg: number } {
  const vt = f.v0_mL + v;
  const a4 = alfa4Edta(f.pH);
  const kCa = a4 * kmy('Ca');
  const kMg = a4 * kmy('Mg');
  const ca = (f.cCa * f.vAliquota_mL) / vt;
  const mg = (f.cMg * f.vAliquota_mL + f.mgEdta_mmol) / vt;
  const y = (cEdta * v + f.mgEdta_mmol) / vt;
  const cT = cTLivreMisto([{ c: ca, k: kCa }, { c: mg, k: kMg }], y);
  return { ca: ca / (1 + kCa * cT), mg: mg / (1 + kMg * cT) };
}

/** Volume de equivalência (mL) de EDTA para Ca²⁺ + Mg²⁺ da alíquota. */
export const volumeEquivalencia = (f: Frasco, cEdta: number) => ((f.cCa + f.cMg) * f.vAliquota_mL) / cEdta;

export const VINHO = '#9c1d47';
export const AZUL_EBT = '#3568d4';
export const ALARANJADO = '#d9822b';
export const INCOLOR_EDTA = '#e9eef2';

/** Cor do líquido com EBT: mistura das três formas (vinho = MIn⁻ e H₂In⁻, azul = HIn²⁻, alaranjado = In³⁻). */
export function corDoEbt(f: Frasco, cEdta: number, v: number, comEbt: boolean): { hex: string; opacidade: number; rotulo: string; azul: number } {
  if (!comEbt) return { hex: INCOLOR_EDTA, opacidade: 0.4, rotulo: 'incolor', azul: 0 };
  const { ca, mg } = livresNoVolume(f, cEdta, v);
  const c = coresEriocromo(f.pH, mg, ca);
  const base = misturarCor(VINHO, AZUL_EBT, c.azul / Math.max(1e-9, c.azul + c.vermelho));
  const hex = c.laranja > 0.01 ? misturarCor(base, ALARANJADO, c.laranja) : base;
  const rotulo = c.laranja >= 0.45 ? 'alaranjado' : c.azul >= 0.85 ? 'azul' : c.azul >= 0.3 ? 'arroxeado' : 'vinho';
  return { hex, opacidade: 0.6, rotulo, azul: c.azul };
}
/** O ponto final que o aluno enxerga: azul puro, sem vestígio de vinho (≥ 85% da forma azul HIn²⁻). */
export const azulPuro = (f: Frasco, cEdta: number, v: number) => coresEriocromo(f.pH, livresNoVolume(f, cEdta, v).mg, livresNoVolume(f, cEdta, v).ca).azul >= 0.85;

/** c(EDTA) = m / (M · V) pelo padrão de Ca²⁺: balão de vBalao mL, alíquota vAliq mL, V mL de EDTA (1:1). */
export const concentracaoEdta = (mCaCO3_g: number, vBalao_mL: number, vAliq_mL: number, V_mL: number, M = MM_CACO3) =>
  ((mCaCO3_g / M) * (vAliq_mL / vBalao_mL)) / (V_mL / 1000);

export type ClasseDureza = 'mole' | 'moderada' | 'dura' | 'muito dura';
/** Faixas usuais em mg/L de CaCO₃ (0–60–120–180). sem fonte conferida: conferir na Portaria/OMS antes de publicar. */
export function classeDeDureza(mgL: number): ClasseDureza {
  return mgL < 60 ? 'mole' : mgL < 120 ? 'moderada' : mgL < 180 ? 'dura' : 'muito dura';
}
