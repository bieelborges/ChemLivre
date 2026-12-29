// Modelo puro do módulo 7 de Orgânica: andares π de um anel, regra 4n + 2, calor de hidrogenação e proporções do HBr.
import dados from '../data/organica-07-aromaticidade.json';
export { dados };

/** Energias dos n orbitais π de um anel (Hückel, em unidades de |β|; negativo = ligante), da mais baixa à mais alta. */
export const andares = (n: number) => Array.from({ length: n }, (_, k) => -2 * Math.cos((2 * Math.PI * k) / n)).sort((a, b) => a - b);
/** Agrupa os degenerados: [energia, quantos]. */
export function grupos(n: number): [number, number][] {
  const g: [number, number][] = [];
  for (const e of andares(n)) { const u = g[g.length - 1]; if (u && Math.abs(u[0] - e) < 1e-9) u[1]++; else g.push([e, 1]); }
  return g;
}
/** Elétrons em cada orbital: enche de baixo para cima, um em cada degenerado antes de emparelhar. */
export function encher(n: number, e: number): number[] {
  const r: number[] = [];
  for (const [, m] of grupos(n)) { const cabe = Math.min(e, 2 * m); for (let i = 0; i < m; i++) r.push((i < cabe ? 1 : 0) + (i < cabe - m ? 1 : 0)); e -= cabe; }
  return r;
}
export const sozinhos = (n: number, e: number) => encher(n, e).filter((q) => q === 1).length;
export type Classe = 'aromático' | 'antiaromático' | 'radical' | 'vazio';
/** Só para anéis planos e conjugados em toda a volta. */
export const classe = (e: number): Classe => (e === 0 ? 'vazio' : e % 2 ? 'radical' : e % 4 === 2 ? 'aromático' : 'antiaromático');
export const especie = (n: number, e: number) => dados.especies.itens.find((s) => s.n === n && s.e === e);

const H = dados.hidrogenacao_kJ_mol;
export const esperadoTrieno = 3 * H.ciclo_hexeno;
export const estabilizacao = esperadoTrieno - H.benzeno;
/** De n bolinhas, quantas ficam no aduto 1,2. */
export const bolinhas12 = (banho: 'frio' | 'morno', n = 20) => Math.round((dados.hbr_butadieno[banho].aduto_12 / 100) * n);
/** Elétrons π do anel, conforme o par do N entre ou não. */
export const contarN = (anel: 'piridina' | 'pirrol', parDentro: boolean) => (anel === 'piridina' ? 6 : 4) + (parDentro ? 2 : 0);
