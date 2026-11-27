// ============================================================
// instrumento.ts — o espectrofotômetro de feixe único (modelo).
// Base: Skoog, Princípios de Análise Instrumental, cap. 13:
// - medida em 3 etapas: 0% T (bloqueador), 100% T (branco) e amostra (p. 282);
// - sem o branco, a perda por reflexão (≈ 8,5%) entra na leitura (p. 276–277);
// - ruído de 0,3% T (Caso I) e incerteza relativa pela Eq. 13-13 (p. 283);
// - faixa de 340 a 625 nm (instrumento típico de ensino, p. 292–293).
// Os números vêm de src/data/lab/co-acac3-bancada.json, não daqui.
// ============================================================

/** Gerador pseudoaleatório com semente (mulberry32): a mesma semente repete o "ruído". */
export function geradorAleatorio(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Número com distribuição normal (média 0, desvio 1), pelo método de Box–Muller. */
export function normal(aleatorio: () => number): number {
  const u = Math.max(aleatorio(), 1e-12);
  const v = aleatorio();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export interface EstadoInstrumento {
  /** λ escolhido (nm) */
  lambdaNm: number;
  /** o ajuste de 0% T (bloqueador) foi feito? */
  zeroFeito: boolean;
  /** o ajuste de 100% T com o branco (solvente) foi feito? */
  brancoFeito: boolean;
}

export interface ParametrosInstrumento {
  faixaNm: [number, number];
  /** incerteza absoluta em T (ex.: 0,003) */
  sT: number;
  /** fração perdida por reflexão na célula (ex.: 0,085) */
  perdaReflexao: number;
}

export type Leitura = { ok: true; T: number; A: number } | { ok: false; motivo: string };

/**
 * Leitura de transmitância de uma amostra com absorbância "verdadeira" aVerdadeira.
 * Sem o 0% T não há leitura confiável; sem o branco, a reflexão entra como absorção.
 */
export function ler(
  aVerdadeira: number,
  estado: EstadoInstrumento,
  p: ParametrosInstrumento,
  aleatorio: () => number,
): Leitura {
  const [min, max] = p.faixaNm;
  if (estado.lambdaNm < min || estado.lambdaNm > max) {
    return { ok: false, motivo: `O aparelho só mede de ${min} a ${max} nm.` };
  }
  if (!estado.zeroFeito) {
    return { ok: false, motivo: 'Faça antes o ajuste de 0% T (sem cubeta, com o bloqueador no feixe).' };
  }
  let T = 10 ** -aVerdadeira;
  if (!estado.brancoFeito) T *= 1 - p.perdaReflexao; // a perda da célula não foi compensada
  T = Math.min(1, Math.max(1e-4, T + p.sT * normal(aleatorio)));
  return { ok: true, T, A: -Math.log10(T) };
}

/** Absorbância extra quando o branco não é feito: −log(1 − perda). */
export function erroSemBranco(perdaReflexao: number): number {
  return -Math.log10(1 - perdaReflexao);
}

/** Incerteza relativa na concentração (Skoog, Eq. 13-13): sc/c = 0,434·sT / (T·log T), em módulo. */
export function incertezaRelativa(T: number, sT: number): number {
  return Math.abs((0.434 * sT) / (T * Math.log10(T)));
}
