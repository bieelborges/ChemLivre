/** Número em pt-BR para as figuras: sinal de menos de verdade, sem "−0" e milhar separado por espaço só a partir de 10 000. */
export function num(v: number, casas = 2): string {
  const r = Math.abs(v) < 0.5 * 10 ** -casas ? 0 : v;
  const t = Math.abs(r).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas, useGrouping: false });
  return (r < 0 ? '−' : '') + (Math.abs(r) >= 1e4 ? t.replace(/\B(?=(\d{3})+(?=,|$))/g, '\u202f') : t);
}
