// Modelo puro do módulo 3 de Bioquímica: Michaelis–Menten, inibição reversível, Lineweaver–Burk, burst da quimotripsina, perfil de pH e curva alostérica.
import dados from '../data/bioquimica-03-enzimas-michaelis-menten.json';

export const EX61 = dados.exemplo_pratico_6_1;
export const PASSOS_QUIMOTRIPSINA = dados.quimotripsina.passos;

export type TipoInibidor = 'nenhum' | 'competitivo' | 'incompetitivo' | 'misto';
export interface Inibidor { conc: number; ki?: number; kiLinha?: number }
export interface ResultadoMM { v0: number; vmaxAp: number; kmAp: number; alpha: number; alphaLinha: number }

/** Eq. 6-30 (Lehninger-7, p. 212): v0 = Vmax[S]/(αKm + α'[S]). Unidades de [S], Km e [I]/KI coerentes entre si. */
export function velocidadeMichaelisMenten(s: number, vmax: number, km: number, inib?: Inibidor): ResultadoMM {
  const alpha = inib?.ki ? 1 + inib.conc / inib.ki : 1;
  const alphaLinha = inib?.kiLinha ? 1 + inib.conc / inib.kiLinha : 1;
  return { v0: (vmax * s) / (alpha * km + alphaLinha * s), vmaxAp: vmax / alphaLinha, kmAp: (alpha * km) / alphaLinha, alpha, alphaLinha };
}

/** Monta o inibidor a partir do tipo e de x = [I]/K (ambos α e α' usam o mesmo x quando mistos, com K' = 4K como convenção do desenho). */
export function inibidorPorTipo(tipo: TipoInibidor, x: number): Inibidor | undefined {
  if (tipo === 'nenhum' || x <= 0) return undefined;
  if (tipo === 'competitivo') return { conc: x, ki: 1 };
  if (tipo === 'incompetitivo') return { conc: x, kiLinha: 1 };
  return { conc: x, ki: 1, kiLinha: 4 };
}

export const vmaxDeKcat = (kcat_s: number, enzimaTotal: number) => kcat_s * enzimaTotal;
export const eficienciaCatalitica = (kcat_s: number, km_M: number) => kcat_s / km_M;
/** Km de uma medida única (Eq. 6-26 rearranjada, Exemplo Prático 6-1, p. 206). */
export const kmDeMedida = (s: number, v0: number, vmax: number) => (s * (vmax - v0)) / v0;
/** [S] para atingir a fração f de Vmax. */
export const sParaFracao = (f: number, km: number) => (f * km) / (1 - f);

export function pontosLineweaverBurk(pontos: { s: number; v0: number }[]) {
  const x = pontos.map((p) => 1 / p.s), y = pontos.map((p) => 1 / p.v0), n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  const sxx = x.reduce((a, b) => a + (b - mx) ** 2, 0), sxy = x.reduce((a, b, i) => a + (b - mx) * (y[i] - my), 0);
  const inclinacao = sxy / sxx, interceptoY = my - inclinacao * mx;
  const syy = y.reduce((a, b) => a + (b - my) ** 2, 0);
  return { invS: x, invV0: y, inclinacao, interceptoY, interceptoX: -interceptoY / inclinacao, vmaxEstimado: 1 / interceptoY, kmEstimado: inclinacao / interceptoY, r2: syy === 0 ? 1 : (sxy * sxy) / (sxx * syy) };
}

/** Ajuste não linear de Michaelis–Menten por varredura de Km com Vmax ótimo em forma fechada (mínimos quadrados em v0). */
export function ajusteNaoLinearMM(pontos: { s: number; v0: number }[]) {
  const vmaxOtimo = (km: number) => { let num = 0, den = 0; for (const p of pontos) { const g = p.s / (km + p.s); num += g * p.v0; den += g * g; } return num / den; };
  const sse = (km: number) => { const vm = vmaxOtimo(km); return pontos.reduce((a, p) => a + (p.v0 - (vm * p.s) / (km + p.s)) ** 2, 0); };
  let lo = Math.min(...pontos.map((p) => p.s)) / 100, hi = Math.max(...pontos.map((p) => p.s)) * 100;
  for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (sse(a) < sse(b)) hi = b; else lo = a; }
  const km = (lo + hi) / 2, vmax = vmaxOtimo(km);
  return { vmax, km, residuos: pontos.map((p) => p.v0 - (vmax * p.s) / (km + p.s)) };
}

/** Burst (p. 216): E + S → EA + P1 (k2, rápido) e EA → E + P2 (k3, limitante), com substrato em excesso (E recarrega na hora). P1 = p-nitrofenol. */
export function preEstacionarioBurst(t: number, eTotal: number, k2: number, k3: number) {
  const soma = k2 + k3;
  const estacionario = (eTotal * k2 * k3) / soma; // velocidade estacionária
  const amplitude = (eTotal * k2 * k2) / (soma * soma); // amplitude do burst (→ [E]total se k2 >> k3)
  const e = 1 - Math.exp(-soma * t);
  return { produto: amplitude * e + estacionario * t, acilEnzima: ((eTotal * k2) / soma) * e, amplitude, velocidadeEstacionaria: estacionario };
}

/** Perfil de pH em sino: fração ativa com dois grupos (um desprotonado, outro protonado). */
export const fracaoAtivaPH = (pH: number, pKa1: number, pKa2: number) => 1 / (1 + 10 ** (pKa1 - pH) + 10 ** (pH - pKa2));

/** Curva alostérica de Hill (enzima reguladora): v0/Vmax = S^n/(K0,5^n + S^n). n = 1 recupera Michaelis–Menten. */
export const velocidadeHill = (s: number, k05: number, n: number) => s ** n / (k05 ** n + s ** n);

/** ΔG‡ e ΔG de reação: K'eq depende só de ΔG'°, não da enzima (Fig. 6-3, p. 193). */
export const KEQ = (dG_kJ: number, T_K = 298.15) => Math.exp(-(dG_kJ * 1000) / (8.314462618 * T_K));
export function perfilEnergia(modo: 'sem' | 'complementar-substrato' | 'complementar-ts') {
  // kJ/mol ilustrativos: E+S em 0, estado de transição, produto em −20.
  const G_S = 0, G_P = -20;
  if (modo === 'sem') return { G_S, G_ES: null as number | null, G_TS: 80, G_P, dGbarreira: 80 };
  if (modo === 'complementar-substrato') return { G_S, G_ES: -50, G_TS: 40, G_P, dGbarreira: 90 }; // armadilha: ES profundo
  return { G_S, G_ES: -15, G_TS: 20, G_P, dGbarreira: 35 };
}
