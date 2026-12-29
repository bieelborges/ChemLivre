// medidas-densidade.ts — paralaxe, dispersão das vidrarias, densidade com os algarismos certos e célula cristalina.
import d from '../../data/lab/medidas-e-densidade.json';
import { fmt } from '../formato';

const S = d.simulacao;
export const RHO_AGUA = d.literatura.agua.rho;
export type Vidraria = 'bequer' | 'proveta' | 'pipeta';
export type Metal = 'Fe' | 'Al' | 'Cu';
export const VIDRARIAS = d.literatura.vidrarias as { id: Vidraria; nome: string; tol_mL: number; casas: number }[];
export const METAIS = d.literatura.metais as { id: Metal; nome: string; rho: number }[];
export const rhoMetal = (id: Metal) => METAIS.find((m) => m.id === id)!.rho;

/** área interna da proveta (cm²): 1 mL sobe 1/área cm */
export const AREA = Math.PI * S.raio_proveta_cm ** 2;
/** O olhar vai de (D, olho) ao menisco no eixo e cruza a escala, na frente do vidro, a r do eixo. */
export const paralaxe_mL = (olho_cm: number) => ((olho_cm * S.raio_proveta_cm) / S.distancia_olho_cm) * AREA;
export const leitura = (V: number, olho_cm: number) => Math.round((V + paralaxe_mL(olho_cm)) * 10) / 10;
/** volume transferido na n-ésima vez, sempre dentro da tolerância */
export function transferido(id: Vidraria, n: number, serie: number): number {
  const i = VIDRARIAS.findIndex((v) => v.id === id), u = S.desvios[(serie + i) % S.desvios.length][n % 3];
  return 10 + VIDRARIAS[i].tol_mL * u;
}
/** algarismos significativos de um volume anotado com uma casa */
export const algarismos = (V: number) => Math.max(1, String(Math.round(Math.abs(V) * 10)).length);
/** densidade escrita com os algarismos que o volume permite */
export function densidadeTexto(m: number, V: number): string {
  const r = m / V, inteiros = Math.max(1, Math.floor(Math.log10(r)) + 1);
  return fmt(r, Math.max(0, algarismos(V) - inteiros));
}
/** densidade (g/cm³) pela célula: Z átomos num cubo de aresta a */
export const densidadeCelula = (Z: number, M: number, a_pm: number) => (Z * M) / (6.02214e23 * (a_pm * 1e-10) ** 3);
export const media = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
export const amplitude = (x: number[]) => Math.max(...x) - Math.min(...x);
