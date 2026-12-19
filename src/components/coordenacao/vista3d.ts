// ============================================================
// vista3d.ts — a "câmera" das figuras do módulo 9: gira pontos 3D e os projeta num SVG.
// Só geometria de desenho (nenhuma química): a química dos isômeros mora em src/lib/isomeria.ts.
//
// Convenção de tela (docs/regras/UX_VISUAL.md, regra 8): z na VERTICAL (para cima) e x na HORIZONTAL (para a direita);
// y aponta para DENTRO da tela. Uma câmera fixa olha um pouco de lado e de cima (sem isso, +y e −y cairiam em cima
// do metal e o octaedro pareceria um losango plano: erro de conceito induzido pelo desenho).
// O giro do aluno (botões ‹ › ˄ ˅) é aplicado ANTES da câmera, em degraus de 30° em torno de z e de x do próprio
// desenho: três degraus = 90°, e as 24 rotações do octaedro ficam ao alcance dos botões.
// ============================================================
import type { Matriz, Vec } from '../../lib/isomeria';

export const IDENTIDADE: Matriz = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
export function mul(a: Matriz, b: Matriz): Matriz {
  const r: Matriz = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
  return r;
}
export const transposta = (a: Matriz): Matriz => [
  [a[0][0], a[1][0], a[2][0]],
  [a[0][1], a[1][1], a[2][1]],
  [a[0][2], a[1][2], a[2][2]],
];
export const aplicarM = (m: Matriz, v: Vec): Vec => [
  m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
  m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
  m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
];
/** Rotação em torno de z (o eixo vertical da tela). Ângulo positivo leva a frente (−y) para a direita (+x). */
export function rotZ(graus: number): Matriz {
  const a = (graus * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
}
/** Rotação em torno de x (o eixo horizontal da tela). Ângulo negativo levanta a frente (−y) para cima (+z). */
export function rotX(graus: number): Matriz {
  const a = (graus * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
}
/** A câmera fixa: gira 25° em torno de z e inclina 15°, para o eixo y (profundidade) não sumir atrás do metal. */
export const CAMERA: Matriz = mul(rotX(-15), rotZ(-25));
/** Espelho no plano vertical da tela (x da tela → −x): é o espelho que "fica entre os dois painéis". */
export const ESPELHO_DA_TELA: Matriz = [
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

export interface Ponto2D {
  x: number;
  y: number;
  /** profundidade: positivo = mais longe de quem olha */
  prof: number;
}
/** Projeta um ponto 3D (já girado pelo aluno) no quadro do SVG: câmera fixa, projeção ortográfica. */
export function projetar(v: Vec, giro: Matriz, centro: [number, number], escala: number): Ponto2D {
  const p = aplicarM(CAMERA, aplicarM(giro, v));
  return { x: centro[0] + p[0] * escala, y: centro[1] - p[2] * escala, prof: p[1] };
}

// ---------- quaternions: para animar o giro de uma orientação até outra pelo caminho mais curto ----------
type Quat = [number, number, number, number]; // w, x, y, z
export function paraQuat(m: Matriz): Quat {
  const t = m[0][0] + m[1][1] + m[2][2];
  let q: Quat;
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    q = [s / 4, (m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s];
  } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
    const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2;
    q = [(m[2][1] - m[1][2]) / s, s / 4, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s];
  } else if (m[1][1] > m[2][2]) {
    const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2;
    q = [(m[0][2] - m[2][0]) / s, (m[0][1] + m[1][0]) / s, s / 4, (m[1][2] + m[2][1]) / s];
  } else {
    const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2;
    q = [(m[1][0] - m[0][1]) / s, (m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, s / 4];
  }
  const n = Math.hypot(...q);
  return q.map((c) => c / n) as Quat;
}
export function deQuat([w, x, y, z]: Quat): Matriz {
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
    [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
    [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
  ];
}
/** Interpola duas rotações (t de 0 a 1) pelo menor arco. */
export function interpolar(a: Matriz, b: Matriz, t: number): Matriz {
  const qa = paraQuat(a);
  let qb = paraQuat(b);
  let cos = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3];
  if (cos < 0) {
    qb = qb.map((c) => -c) as Quat;
    cos = -cos;
  }
  if (cos > 0.9995) return deQuat(qa.map((c, i) => c + (qb[i] - c) * t) as Quat);
  const ang = Math.acos(Math.min(1, cos));
  const s = Math.sin(ang);
  const ka = Math.sin((1 - t) * ang) / s;
  const kb = Math.sin(t * ang) / s;
  const q = qa.map((c, i) => c * ka + qb[i] * kb) as Quat;
  const n = Math.hypot(...q);
  return deQuat(q.map((c) => c / n) as Quat);
}

/**
 * Se a diferença entre dois giros leva cada vértice do octaedro noutro vértice (as duas vistas "encaixam"),
 * devolve a permutação dos sítios; senão, null. Usado para dizer quando os dois painéis coincidem.
 */
export function permutacaoEntre(giroA: Matriz, giroB: Matriz, sitios: readonly Vec[]): number[] | null {
  const m = mul(transposta(giroA), giroB);
  const perm: number[] = [];
  for (const v of sitios) {
    const w = aplicarM(m, v);
    const k = sitios.findIndex((s) => Math.abs(s[0] - w[0]) + Math.abs(s[1] - w[1]) + Math.abs(s[2] - w[2]) < 1e-3);
    if (k < 0) return null;
    perm.push(k);
  }
  return perm;
}
