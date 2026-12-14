// ============================================================
// titulacao-visual.ts — o que se VÊ na titulação com KMnO4 (funções puras, sem THREE).
// Escolhas didáticas da simulação (não são dados de literatura): vazão da torneira,
// quanto cada gota colore e como o rosa some. A química (quando há excesso de MnO4⁻)
// vem do motor (src/lab/motor/oxalato.svelte.ts).
// ============================================================
export const INCOLOR = '#dfe9ef';
export const ROSA = '#d5329a';
export const GOTA_ML = 0.05;
/** abertura da torneira (0 fechada … 1 aberta) a partir da qual a bureta deixa de pingar e vira jato */
export const LIMITE_JATO = 0.75;
/** abaixo disto a torneira ainda está "fechada" (folga do cabo) */
export const LIMITE_FECHADA = 0.12;

const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Vazão da torneira: pingando (gotas/s) ou jato contínuo (mL/s). */
export function fluxoTorneira(abertura: number): { gotasPorSeg: number; mLPorSeg: number; jato: boolean } {
  const a = lim(abertura, 0, 1);
  if (a < LIMITE_FECHADA) return { gotasPorSeg: 0, mLPorSeg: 0, jato: false };
  if (a < LIMITE_JATO) {
    const g = 0.5 + ((a - LIMITE_FECHADA) / (LIMITE_JATO - LIMITE_FECHADA)) * 2.5;
    return { gotasPorSeg: g, mLPorSeg: g * GOTA_ML, jato: false };
  }
  return { gotasPorSeg: 0, mLPorSeg: 0.15 + ((a - LIMITE_JATO) / (1 - LIMITE_JATO)) * 1.35, jato: true };
}

/** O rosa de cada gota: sobe com o volume que caiu e some com constante de tempo tau (s). */
export const somarPulso = (pulso: number, dvMl: number) => lim(pulso + dvMl * 8, 0, 1);
export const decairPulso = (pulso: number, dtSeg: number, tauSeg: number) => pulso * Math.exp(-dtSeg / Math.max(1e-6, tauSeg));

/** Intensidade do rosa (0–1): o maior entre o pulso da última gota e o excesso persistente de MnO4⁻. */
export function intensidadeRosa(pulso: number, excessoMl: number, rosaFalso = false): number {
  const persistente = excessoMl > 0 ? lim(0.3 + (excessoMl / 0.4) * 0.7, 0, 1) : rosaFalso ? 0.55 : 0;
  return Math.max(lim(pulso, 0, 1), persistente);
}

const canal = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
export function misturarCor(a: string, b: string, t: number): string {
  const k = lim(t, 0, 1);
  const c = [0, 1, 2].map((i) => Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * k));
  return '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('');
}
/** Cor e opacidade do líquido do Erlenmeyer (pálido; o rosa é sempre bem visível). */
export function corDoErlenmeyer(intensidade: number): { cor: string; opacidade: number } {
  return { cor: misturarCor(INCOLOR, ROSA, intensidade), opacidade: 0.5 + 0.3 * lim(intensidade, 0, 1) };
}
