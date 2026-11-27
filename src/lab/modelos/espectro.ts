// ============================================================
// espectro.ts — modelo de espectrofotometria (funções puras).
// Lei de Beer–Lambert, transmitância e curva de calibração por
// regressão linear (mínimos quadrados). Nenhuma constante mora
// aqui: ε, caminho óptico etc. vêm dos arquivos de src/data/,
// sempre com fonte. Testes em espectro.test.ts (npm run testar).
// ============================================================

/** Absorbância pela lei de Beer–Lambert: A = ε · b · c (adimensional). */
export function absorbancia(epsilon: number, caminhoCm: number, concentracaoMolL: number): number {
  return epsilon * caminhoCm * concentracaoMolL;
}

/** ε a partir de log ε, como as tabelas costumam publicar (ex.: Barnum 1961). */
export function epsilonDeLog(logEpsilon: number): number {
  return Math.pow(10, logEpsilon);
}

/** Transmitância T = 10^(−A), entre 0 e 1 (multiplique por 100 para %T). */
export function transmitancia(a: number): number {
  return Math.pow(10, -a);
}

/** Absorbância a partir da transmitância: A = −log10(T). */
export function absorbanciaDeTransmitancia(t: number): number {
  if (t <= 0 || t > 1) throw new RangeError('A transmitância precisa estar entre 0 (exclusive) e 1.');
  return -Math.log10(t);
}

/** Concentração a partir da absorbância, quando ε e b são conhecidos: c = A / (ε · b). */
export function concentracaoPorBeer(a: number, epsilon: number, caminhoCm: number): number {
  return a / (epsilon * caminhoCm);
}

export interface Ponto {
  /** concentração (mol/L) */
  x: number;
  /** absorbância medida */
  y: number;
}

export interface Reta {
  /** inclinação (na curva de calibração: ε · b) */
  inclinacao: number;
  /** intercepto (idealmente perto de zero, se o branco foi bem feito) */
  intercepto: number;
  /** coeficiente de determinação R² (1 = todos os pontos na reta) */
  r2: number;
  /** número de pontos usados */
  n: number;
}

/** Regressão linear por mínimos quadrados: y = inclinação · x + intercepto. */
export function regressaoLinear(pontos: Ponto[]): Reta {
  const n = pontos.length;
  if (n < 2) throw new RangeError('A regressão precisa de pelo menos 2 pontos.');
  const mx = pontos.reduce((s, p) => s + p.x, 0) / n;
  const my = pontos.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const p of pontos) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
  }
  if (sxx === 0) throw new RangeError('Os pontos precisam ter concentrações diferentes.');
  const inclinacao = sxy / sxx;
  const intercepto = my - inclinacao * mx;
  // R² = 1 − (soma dos resíduos²)/(soma total²); se todos os y forem iguais, a reta é exata.
  const ssRes = pontos.reduce((s, p) => s + (p.y - (inclinacao * p.x + intercepto)) ** 2, 0);
  const r2 = syy === 0 ? 1 : 1 - ssRes / syy;
  return { inclinacao, intercepto, r2, n };
}

/** Concentração de uma amostra pela curva de calibração: c = (A − intercepto) / inclinação. */
export function concentracaoPelaCurva(a: number, reta: Reta): number {
  return (a - reta.intercepto) / reta.inclinacao;
}
