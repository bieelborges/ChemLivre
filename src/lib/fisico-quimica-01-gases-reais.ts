// ============================================================
// fisico-quimica-01-gases-reais.ts — modelo puro do módulo 1 de Físico-Química.
// Gás ideal, fator Z, virial, van der Waals (cúbica, constantes críticas, Maxwell) e estados correspondentes.
// Dados: src/data/fisico-quimica-01-gases-reais.json (Atkins & de Paula, 8ª ed.). Unidades do núcleo: SI (Pa, m³/mol, K).
// ============================================================
import dados from '../data/fisico-quimica-01-gases-reais.json';

export const R = dados.constantes_fisicas.R_SI;
export const ATM = dados.constantes_fisicas.p_atm_Pa;

export interface Gas {
  id: string; nome: string; formula: string;
  a: number; b: number;            // SI: Pa m⁶ mol⁻² e m³ mol⁻¹
  pc: number | null; Vc: number; Tc: number; Zc: number; TB: number | null; // SI (pc em Pa, Vc em m³/mol)
  B: Record<string, number>;       // m³/mol por temperatura (K, como texto)
  nota?: string;
}

/** a em atm dm⁶ mol⁻² → Pa m⁶ mol⁻²; b em 10⁻² dm³ mol⁻¹ → m³ mol⁻¹. */
export const aParaSI = (aAtmDm6: number) => aAtmDm6 * ATM * 1e-6;
export const bParaSI = (b1e2Dm3: number) => b1e2Dm3 * 1e-2 * 1e-3;

export const GASES: Gas[] = dados.gases.map((g) => ({
  id: g.id, nome: g.nome, formula: g.formula,
  a: aParaSI(g.a_atm_dm6_mol2), b: bParaSI(g.b_1e_menos2_dm3_mol),
  pc: g.pc_atm === null ? null : g.pc_atm * ATM, Vc: g.Vc_cm3_mol * 1e-6, Tc: g.Tc_K, Zc: g.Zc_exp, TB: g.TB_K,
  B: Object.fromEntries(Object.entries(g.B_cm3_mol as Record<string, number>).map(([t, v]) => [t, v * 1e-6])),
  nota: (g as { nota?: string }).nota,
}));
export const gasPorId = (id: string): Gas => GASES.find((g) => g.id === id) ?? GASES[0];

export const pressaoIdeal = (n: number, T: number, V: number) => (n * R * T) / V;

/** p = RT/(Vm − b) − a/Vm². Exige Vm > b. */
export function pressaoVanDerWaals(Vm: number, T: number, a: number, b: number): number {
  if (!(Vm > b)) throw new RangeError('Vm precisa ser maior que b');
  return (R * T) / (Vm - b) - a / (Vm * Vm);
}

/** Raízes reais de x³ + c2·x² + c1·x + c0 = 0, em ordem crescente (método trigonométrico/Cardano). */
export function raizesCubica(c2: number, c1: number, c0: number): number[] {
  const p = c1 - (c2 * c2) / 3;
  const q = (2 * c2 ** 3) / 27 - (c2 * c1) / 3 + c0;
  const desloc = -c2 / 3;
  const disc = (q * q) / 4 + p ** 3 / 27;
  const escala = Math.max(Math.abs(p) ** 1.5, Math.abs(q), 1e-300);
  let t: number[];
  if (Math.abs(disc) < 1e-12 * escala * escala) {
    t = Math.abs(p) < 1e-300 && Math.abs(q) < 1e-300 ? [0] : [(3 * q) / p, (-3 * q) / (2 * p)];
  } else if (disc > 0) {
    const s = Math.sqrt(disc);
    t = [Math.cbrt(-q / 2 + s) + Math.cbrt(-q / 2 - s)];
  } else {
    const r = 2 * Math.sqrt(-p / 3);
    const ang = Math.acos(Math.max(-1, Math.min(1, ((3 * q) / (p * r)))));
    t = [0, 1, 2].map((k) => r * Math.cos((ang - 2 * Math.PI * k) / 3));
  }
  return t.map((x) => x + desloc).sort((u, v) => u - v);
}

/** Volumes molares de van der Waals a (p, T): 1 raiz (monofásico) ou 3 (região de laço). faseVapor = maior; faseLiquida = menor, se houver 3. */
export function volumeMolarVanDerWaals(p: number, T: number, a: number, b: number) {
  const raizes = raizesCubica(-(b + (R * T) / p), a / p, -(a * b) / p).filter((v) => v > b);
  const faseVapor = raizes[raizes.length - 1];
  return { raizesReais: raizes, faseVapor, faseLiquida: raizes.length === 3 ? raizes[0] : undefined };
}

export const fatorCompressibilidade = (p: number, Vm: number, T: number) => (p * Vm) / (R * T);

/** Eqs. de van der Waals no ponto crítico: Vc = 3b, Tc = 8a/(27Rb), pc = a/(27b²), Zc = 3/8, T_Boyle = a/(Rb). */
export function constantesCriticasVdw(a: number, b: number) {
  return { Vc: 3 * b, Tc: (8 * a) / (27 * R * b), pc: a / (27 * b * b), Zc: 3 / 8, TB: a / (R * b) };
}

/** Forma reduzida (Atkins, Tab. 1.7): p_r = 8T_r/(3V_r − 1) − 3/V_r². */
export const pressaoReduzidaVdw = (Vr: number, Tr: number) => (8 * Tr) / (3 * Vr - 1) - 3 / (Vr * Vr);

/** Z = 1 + B/Vm + C/Vm². */
export const compressibilidadeVirial = (Vm: number, B: number, C = 0) => 1 + B / Vm + C / (Vm * Vm);

/** Segundo coeficiente virial de van der Waals no limite de baixa densidade: B(T) = b − a/(RT). */
export const segundoViriaisVdw = (T: number, a: number, b: number) => b - a / (R * T);

/** Z a (p, T) por vdW na raiz de vapor. */
export function zVanDerWaals(p: number, T: number, a: number, b: number): number {
  const { faseVapor } = volumeMolarVanDerWaals(p, T, a, b);
  return fatorCompressibilidade(p, faseVapor, T);
}

/** Z do virial truncado em B, resolvendo p = (RT/Vm)(1 + B/Vm) para Vm (raiz maior). */
export function zVirialB(p: number, T: number, B: number): number {
  // p·Vm² − RT·Vm − RT·B = 0
  const d = (R * T) ** 2 + 4 * p * R * T * B;
  if (d < 0) return NaN;
  const Vm = (R * T + Math.sqrt(d)) / (2 * p);
  return (p * Vm) / (R * T);
}

/** Construção de Maxwell para T < Tc: pressão de vapor p* (igualdade das áreas) e volumes do líquido e do vapor saturados. */
export function maxwellVdw(T: number, a: number, b: number): { p: number; Vliquido: number; Vvapor: number } | null {
  const { Tc } = constantesCriticasVdw(a, b);
  if (T >= Tc) return null;
  // Extremos locais de p(V): R·T·V³ − 2a·V² + 4ab·V − 2ab² = 0
  const ext = raizesCubica(-(2 * a) / (R * T), (4 * a * b) / (R * T), -(2 * a * b * b) / (R * T)).filter((v) => v > b);
  if (ext.length < 2) return null;
  const pmin = pressaoVanDerWaals(ext[0], T, a, b);
  const pmax = pressaoVanDerWaals(ext[ext.length - 1], T, a, b);
  const areaDesequilibrio = (p: number) => {
    const r = volumeMolarVanDerWaals(p, T, a, b).raizesReais;
    const V1 = r[0], V2 = r[r.length - 1];
    return R * T * Math.log((V2 - b) / (V1 - b)) + a * (1 / V2 - 1 / V1) - p * (V2 - V1);
  };
  let lo = Math.max(pmin, 1e-9 * pmax) * (1 + 1e-9);
  let hi = pmax * (1 - 1e-9);
  for (let i = 0; i < 200; i++) {
    const meio = (lo + hi) / 2;
    if (areaDesequilibrio(meio) > 0) lo = meio; else hi = meio;
  }
  const p = (lo + hi) / 2;
  const r = volumeMolarVanDerWaals(p, T, a, b).raizesReais;
  return { p, Vliquido: r[0], Vvapor: r[r.length - 1] };
}

export const N_A = dados.constantes_fisicas.N_A;

/** Raio efetivo (m) a partir de b ≈ 4·V_molécula·N_A, com V_molécula = (4/3)πr³ (Atkins, Justificativa 1.1, p. 18). */
export const raioDeB = (b: number) => Math.cbrt((3 * b) / (16 * Math.PI * N_A));

/** Pontos (Vm, p) da isoterma de vdW, com Vm entre Vmin e Vmax (ambos > b), espaçados em escala logarítmica. */
export function isoterma(T: number, a: number, b: number, Vmin: number, Vmax: number, n = 120) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const Vm = Vmin * Math.pow(Vmax / Vmin, i / n);
    return { Vm, p: pressaoVanDerWaals(Vm, T, a, b) };
  });
}

/** Z(p) por vdW (raiz de vapor) de p→0 até pMax; abaixo de Tc para na pressão de vapor de Maxwell. */
export function curvaZ(T: number, a: number, b: number, pMax: number, n = 80) {
  const sat = maxwellVdw(T, a, b);
  const fim = sat ? Math.min(pMax, sat.p) : pMax;
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = Math.max(fim * (i / n), fim * 1e-4);
    return { p, Z: zVanDerWaals(p, T, a, b) };
  });
}
