// Modelo puro do módulo 11 de Físico-Química: soma de momentos, correlação de spin, campo autoconsistente do He e dubleto dos alcalinos.
import dados from '../data/fisico-quimica-11-atomos-e-termos.json';
export { dados };
/** Série de Clebsch–Gordan: do maior ao menor, de 1 em 1. */
export function serie(a: number, b: number) { const o: number[] = []; for (let x = a + b; x >= Math.abs(a - b) - 1e-9; x--) o.push(x); return o; }
export const LETRAS = 'SPDFGHI';
export const comprimento = (j: number) => Math.sqrt(j * (j + 1));
/** Ângulo (graus) entre as duas setas para que a soma tenha o comprimento √(c(c+1)). */
export const angulo = (a: number, b: number, c: number) => (Math.acos(Math.max(-1, Math.min(1, (c * (c + 1) - a * (a + 1) - b * (b + 1)) / (2 * comprimento(a) * comprimento(b))))) * 180) / Math.PI;
/** Dois elétrons nos dois primeiros níveis de uma caixa de largura 1: densidade conjunta; s = −1 (spins paralelos) ou +1 (emparelhados). */
export function conjunta(x1: number, x2: number, s: 1 | -1) { const f = (n: number, x: number) => Math.SQRT2 * Math.sin(n * Math.PI * x); return ((f(1, x1) * f(2, x2) + s * f(2, x1) * f(1, x2)) ** 2) / 2; }
/** Distância média entre os dois elétrons. */
export function distancia(s: 1 | -1, n = 120) { let a = 0, b = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5) / n, y = (j + 0.5) / n, p = conjunta(x, y, s); a += p * Math.abs(x - y); b += p; } return a / b; }
/** Repulsão média (hartree) entre dois elétrons em orbitais 1s de expoentes a e b. */
export const repulsao = (a: number, b: number) => (a * b * (a * a + 3 * a * b + b * b)) / (a + b) ** 3;
/** Energia (hartree) de um elétron 1s de expoente z no campo do núcleo Z = 2 e do outro elétron, de expoente o. */
export const umEletron = (z: number, o: number) => (z * z) / 2 - 2 * z + repulsao(z, o);
export function melhor(o: number) { let a = 1, b = 2.2; for (let i = 0; i < 60; i++) { const c = a + (b - a) * 0.382, d = a + (b - a) * 0.618; if (umEletron(c, o) < umEletron(d, o)) b = d; else a = c; } return (a + b) / 2; }
export const total = (a: number, b: number) => (a * a) / 2 - 2 * a + (b * b) / 2 - 2 * b + repulsao(a, b);
/** Energia do nível j (cm⁻¹) com constante A: ½A[j(j+1) − l(l+1) − s(s+1)]. */
export const nivelJ = (A: number, j: number, l = 1, s = 0.5) => 0.5 * A * (j * (j + 1) - l * (l + 1) - s * (s + 1));
export const separacao = (A: number) => nivelJ(A, 1.5) - nivelJ(A, 0.5);
export type Nv = { id: string; n: number; L: number; m: 1 | 3 };
export const HELIO: Nv[] = [[1, 0, 1], [2, 0, 1], [2, 1, 1], [3, 0, 1], [3, 1, 1], [3, 2, 1], [2, 0, 3], [2, 1, 3], [3, 0, 3], [3, 1, 3], [3, 2, 3]].map(([n, L, m]) => ({ id: `${n}${m === 1 ? '¹' : '³'}${LETRAS[L]}`, n, L, m: m as 1 | 3 }));
/** Queda com emissão de luz entre níveis do hélio (Δn vale qualquer um). */
export function queda(a: Nv, b: Nv): 'ok' | 'spin' | 'L' { return a.m !== b.m ? 'spin' : Math.abs(a.L - b.L) !== 1 ? 'L' : 'ok'; }
