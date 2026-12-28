// Modelo puro da bancada da glicina: pH pelo balanço de carga completo (dois pKa), com HCl e NaOH,
// e a leitura da curva (pI no salto, pKa no meio dos patamares). pKa: src/data/bioquimica-01-….json (Lehninger).
// Aproximação: sem coeficientes de atividade (concentração = atividade), pKw = 14 a 25 °C.
import { aminoacidoPorTres, cargaLiquida, gruposDoAminoacido, migracao, type Migracao } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
import d from '../../data/lab/titulacao-glicina.json';

const GLY = aminoacidoPorTres('Gly');
const GRUPOS = gruposDoAminoacido(GLY);
const KW = 10 ** -d.simulacao.pKw;
export const PK1 = GLY.pK1;
export const PK2 = GLY.pK2;
export const PI = (PK1 + PK2) / 2;

/** Carga média da glicina em um pH (+1 → 0 → −1). */
export const carga = (pH: number) => cargaLiquida(pH, GRUPOS);
/** Lugar da mancha na fita, com o cátodo (−) em −1 e o ânodo (+) em +1: carga positiva anda para o lado negativo. */
export const posicaoNaFita = (pH: number) => -carga(pH);
export const paraOndeAnda = (pH: number): Migracao => migracao(carga(pH));

/** Frações [⁺H₃N–CH₂–COOH, zwitterion, H₂N–CH₂–COO⁻]. */
export function fracoes(pH: number): [number, number, number] {
  const a = 10 ** (PK1 - pH); // cátion / zwitterion
  const b = 10 ** (pH - PK2); // ânion / zwitterion
  const s = 1 + a + b;
  return [a / s, 1 / s, b / s];
}

/** Quantidades em mmol e volume em mL. */
export interface Solucao { gly: number; cl: number; na: number; V: number }

/** pH da mistura: resolve [H⁺] + [Na⁺] + c·Z = [OH⁻] + [Cl⁻] por bisseção (o lado esquerdo menos o direito só cai com o pH). */
export function phDaSolucao({ gly, cl, na, V }: Solucao): number {
  let lo = -1;
  let hi = 15;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    const h = 10 ** -m;
    if (h - KW / h + (gly * carga(m) + na - cl) / V > 0) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

export interface PontoPH { v: number; pH: number }
export interface Salto { v: number; pH: number; de: number; ate: number }

/** O salto: intervalo de maior ΔpH/ΔV. O vértice da parábola pelos vizinhos dá V; o pH sai por interpolação. */
export function acharSalto(pontos: PontoPH[]): Salto | null {
  const s = pontos.slice(1).map((p, i) => ({ a: pontos[i], b: p, v: (p.v + pontos[i].v) / 2, d: (p.pH - pontos[i].pH) / (p.v - pontos[i].v) }));
  if (s.length < 3) return null;
  const k = s.reduce((m, x, i) => (x.d > s[m].d ? i : m), 0);
  let v = s[k].v;
  if (k > 0 && k < s.length - 1) {
    // parábola por três pontos (forma de Newton); o vértice fica preso entre os vizinhos
    const [p, q, r] = [s[k - 1], s[k], s[k + 1]];
    const d1 = (q.d - p.d) / (q.v - p.v);
    const d2 = ((r.d - q.d) / (r.v - q.v) - d1) / (r.v - p.v);
    if (d2 < 0) v = Math.min(r.v, Math.max(p.v, (p.v + q.v) / 2 - d1 / (2 * d2)));
  }
  const pH = phNaCurva(pontos, v);
  return pH === null ? null : { v, pH, de: s[k].a.pH, ate: s[k].b.pH };
}

/** pH lido na curva em V, por interpolação linear; null fora do trecho medido. */
export function phNaCurva(pontos: PontoPH[], v: number): number | null {
  const i = pontos.findIndex((p) => p.v >= v);
  if (i < 0) return null;
  if (i === 0) return pontos[0].v === v ? pontos[0].pH : null;
  const [a, b] = [pontos[i - 1], pontos[i]];
  return a.pH + ((b.pH - a.pH) * (v - a.v)) / (b.v - a.v);
}

/** pH no meio de um patamar: reta de mínimos quadrados pelos pontos a ±raio mL (a curva é quase reta ali). */
export function phNoPatamar(pontos: PontoPH[], v: number, raio = 1.2): number | null {
  const p = pontos.filter((x) => Math.abs(x.v - v) <= raio);
  if (p.length < 3 || !p.some((x) => x.v <= v) || !p.some((x) => x.v >= v)) return phNaCurva(pontos, v);
  const mv = p.reduce((s, x) => s + x.v, 0) / p.length;
  const mp = p.reduce((s, x) => s + x.pH, 0) / p.length;
  const sxx = p.reduce((s, x) => s + (x.v - mv) ** 2, 0);
  return mp + (p.reduce((s, x) => s + (x.v - mv) * (x.pH - mp), 0) / sxx) * (v - mv);
}

/**
 * pK₁ a partir do pH do meio do primeiro patamar. Ali o pH é tão baixo que parte do H⁺ está solta na água:
 * [zwitterion] = c/2 + [H⁺] e [cátion] = c/2 − [H⁺], e não metade de cada. `c` = glicina total (mol/L).
 */
export function pk1Corrigido(pH: number, c: number): number | null {
  const h = 10 ** -pH;
  return h < c / 2 ? pH - Math.log10((c / 2 + h) / (c / 2 - h)) : null;
}
