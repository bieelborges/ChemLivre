// Contas das figuras do módulo 1 de Bioquímica (sem desenho): gota de ácido no sangue, força entre íons, água em volta das cadeias, corrida no gel e giro do peptídeo.
import dados from '../data/bioquimica-01-agua-tampoes-aminoacidos.json';
import { cargaLiquida, gruposDoAminoacido, gruposDoPeptideo, aminoacidoPorTres, type Grupo } from './bioquimica-01-agua-tampoes-aminoacidos';

/** Cada H⁺ que entra gasta um HCO₃⁻ e vira um CO₂ dissolvido (H⁺ + HCO₃⁻ → CO₂ + H₂O), em mM. */
export const gotaDeAcido = (s: { hco3: number; co2: number }, h: number) => ({ hco3: s.hco3 - h, co2: s.co2 + h });

/** Força entre duas cargas (Coulomb: 1/εd²), em múltiplos da força na água à distância `ref`. */
export const forcaRelativa = (d: number, eps: number, ref = 0.4) => (dados.agua.epsilon_agua_aprox / eps) * (ref / d) ** 2;

export interface P { x: number; y: number }
/** Cápsula deitada: segmento de meia largura ML; a água ordenada fica à distância CASCA do segmento. */
export const ML = 34, RAIO = 15, CASCA = 25, POR_CADEIA = 16;
export const distSegmento = (p: P, c: P) => Math.hypot(Math.max(0, Math.abs(p.x - c.x) - ML), p.y - c.y);
/** Lugares de água igualmente espaçados em volta de uma cadeia. */
export function lugaresDeAgua(c: P): P[] {
  const reto = 2 * ML, arco = Math.PI * CASCA, total = 2 * (reto + arco);
  return Array.from({ length: POR_CADEIA }, (_, i) => {
    let s = ((i + 0.5) * total) / POR_CADEIA;
    if (s < reto) return { x: c.x - ML + s, y: c.y - CASCA };
    s -= reto;
    if (s < arco) return { x: c.x + ML + CASCA * Math.sin(s / CASCA), y: c.y - CASCA * Math.cos(s / CASCA) };
    s -= arco;
    if (s < reto) return { x: c.x + ML - s, y: c.y + CASCA };
    s -= reto;
    return { x: c.x - ML - CASCA * Math.sin(s / CASCA), y: c.y + CASCA * Math.cos(s / CASCA) };
  });
}
/** Para cada lugar: a posição, ou null se outra cadeia o ocupa (essa água fica solta). */
export const aguasPresas = (cs: P[]): (P | null)[] => cs.flatMap((c, i) => lugaresDeAgua(c).map((p) => (cs.some((o, j) => j !== i && distSegmento(p, o) < CASCA - 2) ? null : p)));

/** Moléculas da tira de focalização. */
export const CORREDORES: { id: string; nome: string; grupos: Grupo[] }[] = [
  ...['Asp', 'Gly', 'His'].map((t) => ({ id: t, nome: aminoacidoPorTres(t).nome.toLowerCase(), grupos: gruposDoAminoacido(aminoacidoPorTres(t)) })),
  { id: 'Asp-His-Lys', nome: 'tripeptídeo Asp-His-Lys', grupos: gruposDoPeptideo(['Asp', 'His', 'Lys']) },
  { id: 'Lys', nome: aminoacidoPorTres('Lys').nome.toLowerCase(), grupos: gruposDoAminoacido(aminoacidoPorTres('Lys')) },
];
export const PARADO = 0.01;
/** Um passo na tira com gradiente de pH (ânodo no lado ácido): positivo sobe de pH, negativo desce. Rapidez só ilustrativa. */
export function andarNoGel(pH: number, g: Grupo[], dt: number): number {
  const Z = cargaLiquida(pH, g);
  return Math.abs(Z) < PARADO ? pH : pH + ((6.5 * Z) / (1 + 1.5 * Math.abs(Z))) * dt;
}

export type V = [number, number, number];
const rad = (g: number) => (g * Math.PI) / 180;
/** Grupo peptídico trans, com a C–N no eixo x (Å). C–N do JSON; os outros comprimentos e ângulos são só para o desenho. */
export function peptideo(psi: number, omega: number, phi: number): Record<'O' | 'C' | 'N' | 'H' | 'CA1' | 'CA2' | 'N1' | 'R1' | 'C2' | 'R2', V> {
  const cn = dados.peptideo.ligacao_CN_angstrom, c60 = 0.5, s60 = Math.sqrt(3) / 2;
  const noPlano = (o: V, l: number, sx: number, sy: number): V => [o[0] + l * c60 * sx, o[1] + l * s60 * sy, 0];
  const C: V = [0, 0, 0], N: V = [cn, 0, 0], CA1 = noPlano(C, 1.5, -1, -1), CA2 = noPlano(N, 1.45, 1, 1);
  // substituinte tetraédrico de um Cα: u aponta do Cα para o grupo plano
  const ramo = (a: V, u: V, l: number, t: number): V => {
    const e1: V = [-u[1], u[0], 0], k = (2 * Math.SQRT2) / 3;
    return [0, 1, 2].map((i) => a[i] + l * (-u[i] / 3 + k * (Math.cos(rad(t)) * e1[i] + Math.sin(rad(t)) * (i === 2 ? 1 : 0)))) as V;
  };
  const u1: V = [c60, s60, 0], u2: V = [-c60, -s60, 0];
  const w = (p: V): V => [p[0], p[1] * Math.cos(rad(omega)) - p[2] * Math.sin(rad(omega)), p[1] * Math.sin(rad(omega)) + p[2] * Math.cos(rad(omega))];
  return {
    C, N, CA1, O: noPlano(C, 1.23, -1, 1), H: w(noPlano(N, 1, 1, -1)), CA2: w(CA2),
    N1: ramo(CA1, u1, 1.45, psi), R1: ramo(CA1, u1, 1.5, psi + 120), C2: w(ramo(CA2, u2, 1.5, phi)), R2: w(ramo(CA2, u2, 1.5, phi + 120)),
  };
}
