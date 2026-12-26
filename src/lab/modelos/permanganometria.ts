// ============================================================
// permanganometria.ts — titulação de oxalato com KMnO4 em meio ácido (funções puras).
//   5 C2O4²⁻ + 2 MnO4⁻ + 16 H⁺ → 10 CO2 + 2 Mn²⁺ + 8 H2O   (n(oxalato) = 2,5 · n(MnO4⁻))
// Inclui: padronização do KMnO4 com oxalato de sódio (padrão primário), curva E × V (Nernst) e
// a reta V × massa da padronização. Idealização termodinâmica: na prática a reação é lenta a frio e
// o Mn²⁺ a catalisa (autocatálise), por isso se aquece a ≈ 60 °C. E° do par MnO4⁻/Mn²⁺ vem de redox.ts.
// ============================================================
import dados from '../../data/lab/oxalato-aluminato-bancada.json';
import { INCLINACAO_NERNST, potencialPulando } from '../../lib/redox';
import { regressaoLinear } from './espectro';
import { MM } from './oxalato-sintese';

export const RAZAO_OXALATO_POR_MNO4 = dados.permanganometria.razao_oxalato_por_permanganato; // 5/2

/** E° (V) de MnO4⁻/Mn²⁺ em meio ácido: cadeia do Latimer do módulo de Redox (MnO4⁻ → Mn²⁺). */
export function E0MnO4(): number {
  const e = potencialPulando('Mn', 'acido', 0, 3);
  if (e === null) throw new Error('Sem E° para MnO4⁻/Mn²⁺ no redox.json');
  return e;
}
/** E° (V) de CO2/H2C2O4 (pressão de CO2 = 1 atm, simplificação); sem fonte conferida. */
export const E0_OXALATO = dados.permanganometria.E0_CO2_H2C2O4_V.valor;

/** Volume equivalente (mL) para uma massa de oxalato de sódio e uma concentração de KMnO4. */
export const volumeEquivalenteOxalatoDeSodio = (massaG: number, cKMnO4: number) =>
  ((massaG / MM.oxalatoDeSodio) / RAZAO_OXALATO_POR_MNO4 / cKMnO4) * 1000;

/** Concentração do KMnO4 (mol/L) a partir da massa de Na2C2O4 e do volume gasto (mL). */
export const concentracaoKMnO4 = (massaG: number, volumeMl: number) =>
  ((massaG / MM.oxalatoDeSodio) / RAZAO_OXALATO_POR_MNO4 / volumeMl) * 1000;

export interface Replicata {
  massa_g: number;
  volume_mL: number;
}
/** Média, desvio-padrão amostral e RSD (%) das concentrações de KMnO4 das replicatas. */
export function padronizar(rep: Replicata[]) {
  if (rep.length < 2) throw new RangeError('Padronize em pelo menos duas replicatas.');
  const cs = rep.map((r) => concentracaoKMnO4(r.massa_g, r.volume_mL));
  const media = cs.reduce((s, c) => s + c, 0) / cs.length;
  const dp = Math.sqrt(cs.reduce((s, c) => s + (c - media) ** 2, 0) / (cs.length - 1));
  return { cs, media, dp, rsdPct: (100 * dp) / media };
}
/**
 * "Curva de padronização": V (mL) × massa de Na2C2O4 (g) é uma reta pela origem com
 * inclinação 400/(M·c) (mL/g); daí c = 400/(M·inclinação). Usa várias massas, não uma só.
 */
export function padronizarPorReta(rep: Replicata[]) {
  const reta = regressaoLinear(rep.map((r) => ({ x: r.massa_g, y: r.volume_mL })));
  return { reta, c: 400 / (MM.oxalatoDeSodio * reta.inclinacao) };
}

/** Mols de oxalato na alíquota titulada: n = 2,5 · c · V. */
export const molsOxalatoTitulado = (cKMnO4: number, volumeMl: number) => (RAZAO_OXALATO_POR_MNO4 * cKMnO4 * volumeMl) / 1000;

export interface ParametrosCurva {
  /** mols de oxalato no erlenmeyer */
  nOxalato_mol: number;
  /** volume inicial no erlenmeyer (mL) */
  volumeInicial_mL: number;
  cKMnO4: number;
  /** [H⁺] (mol/L), constante (simplificação) */
  h: number;
}
/** Volume equivalente (mL). */
export const volumeEquivalente = (p: ParametrosCurva) => ((p.nOxalato_mol / RAZAO_OXALATO_POR_MNO4) / p.cKMnO4) * 1000;

/** Potenciais formais (V) a [H⁺] = h: CO2/H2C2O4 (2 H⁺, 2 e⁻) e MnO4⁻/Mn²⁺ (8 H⁺, 5 e⁻). */
export function potenciaisFormais(h: number) {
  const k = INCLINACAO_NERNST;
  return { ox: E0_OXALATO + k * Math.log10(h), mn: E0MnO4() + ((8 / 5) * k) * Math.log10(h) };
}
/** Potencial no equilíbrio (V) de volume v (mL). Antes do ponto de equivalência vale o par do oxalato; depois, o do Mn. */
export function potencial(p: ParametrosCurva, v: number): number {
  const k = INCLINACAO_NERNST;
  const { ox, mn } = potenciaisFormais(p.h);
  const veq = volumeEquivalente(p);
  const x = v / veq;
  if (Math.abs(x - 1) < 1e-9) return (2 * ox + 5 * mn) / 7; // média ponderada pelos elétrons
  if (x < 1) return ox + (k / 2) * Math.log10(Math.max(x, 1e-3) / (1 - x));
  return mn + (k / 5) * Math.log10(x - 1); // [MnO4⁻]/[Mn²⁺] = (V − Veq)/Veq
}
export function curva(p: ParametrosCurva, vMax: number, passos = 120) {
  return Array.from({ length: passos + 1 }, (_, i) => {
    const v = (vMax * i) / passos;
    return { v, E: potencial(p, v) };
  });
}
/** Descrição qualitativa do que se vê no ponto de volume v (autocatálise e ponto final). */
export function fase(p: ParametrosCurva, v: number): 'antes' | 'equivalencia' | 'depois' {
  const veq = volumeEquivalente(p);
  if (v < veq - 1e-9) return 'antes';
  return v - veq < 1e-9 ? 'equivalencia' : 'depois';
}
