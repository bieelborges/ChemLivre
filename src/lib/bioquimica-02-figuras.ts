// Contas das figuras do módulo 2 de Bioquímica (sem desenho): peptídeo que gira em φ e ψ, hélice α no espaço e o frasco de Anfinsen.
import { HELICE } from './bioquimica-02-estrutura-proteinas';

export type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vet = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const esc = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const uni = (a: V): V => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };
const rad = (g: number) => (g * Math.PI) / 180;
export const dist = (a: V, b: V) => Math.hypot(...sub(a, b));

/** Quarto átomo de uma cadeia a–b–c–d: distância c–d, ângulo b–c–d e diedro a–b–c–d (graus). */
export function colocar(a: V, b: V, c: V, r: number, ang: number, diedro: number): V {
  const bc = uni(sub(c, b)), n = uni(vet(sub(b, a), bc)), m = vet(n, bc), t = rad(ang), d = rad(diedro);
  const x = -r * Math.cos(t), y = r * Math.sin(t) * Math.cos(d), z = r * Math.sin(t) * Math.sin(d);
  return [0, 1, 2].map((i) => c[i]! + x * bc[i]! + y * m[i]! + z * n[i]!) as V;
}
export function diedro(a: V, b: V, c: V, d: V): number {
  const b1 = sub(b, a), b2 = sub(c, b), b3 = sub(d, c), n1 = vet(b1, b2), n2 = vet(b2, b3);
  return (Math.atan2(esc(vet(n1, n2), uni(b2)), esc(n1, n2)) * 180) / Math.PI;
}

export type Atomo = 'CA0' | 'C0' | 'O0' | 'N' | 'H' | 'CA' | 'HA' | 'CB' | 'C' | 'O' | 'N2' | 'H2' | 'CA2';
/** Um resíduo entre duas ligações peptídicas planas (trans), em Å. Comprimentos e ângulos médios, só para o desenho. */
export function residuo(phi: number, psi: number): Record<Atomo, V> {
  const CA: V = [0, 0, 0], a = rad(111), N: V = [-1.46 * Math.sin(a / 2), 1.46 * Math.cos(a / 2), 0], C: V = [1.52 * Math.sin(a / 2), 1.52 * Math.cos(a / 2), 0];
  const C0 = colocar(C, CA, N, 1.33, 122, phi), O0 = colocar(CA, N, C0, 1.23, 123, 0), CA0 = colocar(CA, N, C0, 1.52, 116, 180), H = colocar(C, CA, N, 1.01, 119, phi + 180);
  const N2 = colocar(N, CA, C, 1.33, 116, psi), O = colocar(N, CA, C, 1.23, 121, psi + 180), CA2 = colocar(CA, C, N2, 1.46, 122, 180), H2 = colocar(CA, C, N2, 1.01, 119, 0);
  return { CA, N, C, C0, O0, CA0, H, N2, O, CA2, H2, CB: colocar(C0, N, CA, 1.53, 110, phi - 122), HA: colocar(C0, N, CA, 1.09, 109, phi + 119) };
}
const RAIO: Record<string, number> = { C: 1.7, N: 1.55, O: 1.52, H: 1.1 };
const LIGADOS = new Set(['CA0 C0', 'C0 O0', 'C0 N', 'N H', 'N CA', 'CA HA', 'CA CB', 'CA C', 'C O', 'C N2', 'N2 H2', 'N2 CA2']);
export const LIGACOES = [...LIGADOS].map((s) => s.split(' ') as [Atomo, Atomo]);
/** Par de átomos dos dois lados do Cα que mais se invade (raios de van der Waals). Serve para mostrar onde é o choque, não para decidir a zona. */
export function maiorChoque(p: Record<Atomo, V>, semCB = false): { par: [Atomo, Atomo]; invade: number } {
  const esq: Atomo[] = ['C0', 'O0', 'CA0', 'H'], dir: Atomo[] = ['O', 'N2', 'H2', 'CA2'], cb: Atomo[] = semCB ? [] : ['CB'];
  let par: [Atomo, Atomo] = ['O0', 'O'], invade = -Infinity;
  for (const [A, B] of [[esq, dir], [cb, ['O0', 'O', 'H2']]] as [Atomo[], Atomo[]][]) for (const a of A) for (const b of B) {
    const v = RAIO[a[0]!]! + RAIO[b[0]!]! - dist(p[a], p[b]);
    if (v > invade) { invade = v; par = [a, b]; }
  }
  return { par, invade };
}

/** Átomos do esqueleto na hélice α (Å): raios e defasagens aproximados; passo e resíduos por volta do JSON. */
export function helice(i: number) {
  const giro = 360 / HELICE.residuos_por_volta, h = HELICE.avanco_por_residuo_A;
  const em = (r: number, g: number, z: number): V => [r * Math.cos(rad(giro * i + g)), r * Math.sin(rad(giro * i + g)), h * i + z];
  return { CA: em(2.3, 0, 0), C: em(1.7, 26, 1.1), O: em(2, 20, 2.3), N: em(1.6, -28, -0.9), H: em(1.7, -25, -1.9), R: em(3.7, -8, -0.3) };
}

export interface Frasco { ureia: boolean; redutor: boolean; pontes: 'nativas' | 'nenhuma' | 'trocadas' }
export const INICIO: Frasco = { ureia: false, redutor: false, pontes: 'nativas' };
/** O que acontece com as pontes S–S quando a ureia ou o redutor entra ou sai (Anfinsen). */
export function mexer(f: Frasco, o: 'ureia' | 'redutor', entra: boolean): Frasco {
  const n = { ...f, [o]: entra };
  if (n.redutor && n.ureia) n.pontes = 'nenhuma';                                   // cadeia aberta: o redutor alcança todas
  else if (n.redutor && f.pontes === 'trocadas') n.pontes = 'nativas';              // sem ureia, um pouco de redutor deixa as pontes se corrigirem
  else if (!n.redutor && f.pontes === 'nenhuma') n.pontes = n.ureia ? 'trocadas' : 'nativas'; // o ar oxida
  return n;
}
export const ativa = (f: Frasco) => !f.ureia && f.pontes === 'nativas';
