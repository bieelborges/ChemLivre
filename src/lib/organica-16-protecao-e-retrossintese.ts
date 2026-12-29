// Modelo puro do módulo 16 de Orgânica: chaves de grupos protetores, sinais alternados e profundidade de uma rota.
import dados from '../data/organica-16-protecao-e-retrossintese.json';
export { dados };
export type Chave = 'F' | 'H' | 'OH';
/** Estado: true = capuz posto. Devolve o estado depois de usar a chave. */
export const abrir = (e: boolean[], c: Chave) => e.map((x, i) => x && !dados.capuzes.lista[i].abre.includes(c));
/** Sinal do carbono i visto da carbonila em c: + nela, − no vizinho, + no seguinte… */
export const sinal = (i: number, c: number) => (Math.abs(i - c) % 2 === 0 ? 1 : -1);
/** Corte entre i e i+1 numa cadeia com carbonilas em a < b: os sinais das duas pontas se atraem? */
export const casa = (i: number, a: number, b: number) => sinal(i, a) !== sinal(i + 1, b);
/** Cortes na ordem dada (corte k = entre as peças k e k+1). Devolve os níveis da árvore e a maior fila de etapas. */
export function arvore(n: number, cortes: number[]) {
  const niveis: [number, number][][] = [[[0, n - 1]]];
  let prof = 0;
  const desce = (a: number, b: number, d: number) => {
    const k = cortes.find((c) => c >= a && c < b);
    if (k === undefined) return;
    prof = Math.max(prof, d + 1);
    const nv = (niveis[d + 1] ??= []); nv.push([a, k], [k + 1, b]);
    desce(a, k, d + 1); desce(k + 1, b, d + 1);
  };
  desce(0, n - 1, 0);
  return { niveis, prof };
}
export const rendimento = (etapas: number) => dados.rendimento_por_etapa.valor ** etapas;
