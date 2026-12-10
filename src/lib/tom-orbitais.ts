// ============================================================
// tom-orbitais.ts — as FORMAS dos orbitais, geradas por funções
// matemáticas (nada de figura de terceiros). Usado pelo Orbital3D
// (versão leve em SVG e versão 3D) e pela Hibridizacao.
//
// O que é desenhado: a SUPERFÍCIE onde |ψ| tem um valor fixo (uma
// "isosuperfície"). Analogia: é como a linha de mesma altitude de um
// mapa topográfico, só que em 3D. Dentro dela está a maior parte do
// elétron; a cor (fase + ou −) é o SINAL de ψ, não carga elétrica.
//
// Funções: orbitais do átomo de hidrogênio (hidrogenoides, Z = 1,
// distâncias em raios de Bohr a₀), com os harmônicos esféricos REAIS
// (px, py, pz; dz², dxz...). Matemática padrão da mecânica quântica.
// Os OM são combinações lineares (CLOA) de dois orbitais iguais em dois
// núcleos; a distância entre os núcleos é ESCOLHIDA para o desenho ficar
// legível: as formas são qualitativas, não um cálculo da molécula real.
// ============================================================

/** Ponto no espaço (x, y, z), em a₀. */
type P3 = [number, number, number];
type Funcao = (x: number, y: number, z: number) => number;

// ---------- orbitais atômicos hidrogenoides (normalizados) ----------
const raio = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
const N2 = 1 / (4 * Math.sqrt(2 * Math.PI)); // normalização dos orbitais com n = 2
const R3d = 4 / (81 * Math.sqrt(30)); // parte radial de 3d: R3d · r² · e^(−r/3)
const ao = {
  '1s': (x: number, y: number, z: number) => Math.exp(-raio(x, y, z)) / Math.sqrt(Math.PI),
  '2s': (x: number, y: number, z: number) => { const r = raio(x, y, z); return N2 * (2 - r) * Math.exp(-r / 2); },
  // 2p: o fator x, y ou z dá o plano nodal (onde a coordenada é zero)
  '2px': (x: number, y: number, z: number) => N2 * x * Math.exp(-raio(x, y, z) / 2),
  '2py': (x: number, y: number, z: number) => N2 * y * Math.exp(-raio(x, y, z) / 2),
  '2pz': (x: number, y: number, z: number) => N2 * z * Math.exp(-raio(x, y, z) / 2),
  // 3d reais: polinômio de grau 2 × e^(−r/3); os zeros do polinômio são as superfícies nodais
  '3dz2': (x: number, y: number, z: number) => R3d * Math.sqrt(5 / (16 * Math.PI)) * (3 * z * z - (x * x + y * y + z * z)) * Math.exp(-raio(x, y, z) / 3),
  '3dx2-y2': (x: number, y: number, z: number) => R3d * Math.sqrt(15 / (16 * Math.PI)) * (x * x - y * y) * Math.exp(-raio(x, y, z) / 3),
  '3dxy': (x: number, y: number, z: number) => R3d * Math.sqrt(15 / (4 * Math.PI)) * x * y * Math.exp(-raio(x, y, z) / 3),
  '3dxz': (x: number, y: number, z: number) => R3d * Math.sqrt(15 / (4 * Math.PI)) * x * z * Math.exp(-raio(x, y, z) / 3),
  '3dyz': (x: number, y: number, z: number) => R3d * Math.sqrt(15 / (4 * Math.PI)) * y * z * Math.exp(-raio(x, y, z) / 3),
};

/** As funções atômicas, para quem monta combinações próprias (ex.: SobreposicaoOA, com a distância variável). */
export const FUNCOES_ATOMICAS: Readonly<Record<keyof typeof ao, Funcao>> = ao;
export type { Funcao };

// ---------- orbitais moleculares (CLOA de dois átomos no eixo z) ----------
/** Meia distância entre os núcleos (a₀), escolhida para o desenho (ilustrativa). */
// (2,5 a₀: longe do nó radial do 2s hidrogenoide, que fica em r = 2a₀ e zeraria o σ2s no centro)
export const MEIA_DISTANCIA = 2.5;
const emA = (f: Funcao): Funcao => (x, y, z) => f(x, y, z + MEIA_DISTANCIA); // núcleo A em z = −d
const emB = (f: Funcao): Funcao => (x, y, z) => f(x, y, z - MEIA_DISTANCIA); // núcleo B em z = +d
const soma = (a: Funcao, b: Funcao, s: 1 | -1): Funcao => (x, y, z) => a(x, y, z) + s * b(x, y, z);
// Sinais: os dois pz apontam para +z. No σ2p LIGANTE, o lóbulo de A que olha para B (+)
// encontra o lóbulo de B que olha para A, que precisa ter o mesmo sinal: por isso pzA − pzB.
const mo = {
  'σ1s': soma(emA(ao['1s']), emB(ao['1s']), 1),
  'σ*1s': soma(emA(ao['1s']), emB(ao['1s']), -1),
  'σ2s': soma(emA(ao['2s']), emB(ao['2s']), 1),
  'σ*2s': soma(emA(ao['2s']), emB(ao['2s']), -1),
  'σ2p': soma(emA(ao['2pz']), emB(ao['2pz']), -1),
  'σ*2p': soma(emA(ao['2pz']), emB(ao['2pz']), 1),
  'π2p': soma(emA(ao['2px']), emB(ao['2px']), 1),
  'π*2p': soma(emA(ao['2px']), emB(ao['2px']), -1),
};

// ---------- híbridos (TLV): s + p na direção u ----------
/**
 * Híbrido spⁿ apontando na direção u (vetor unitário):
 * ψ = a·(−2s) + b·2p_u, com a² = 1/(n+1) e b² = n/(n+1)
 * (sp: a = b = 1/√2; sp²: 1/√3 e √(2/3); sp³: 1/2 e √3/2).
 * Por que −2s? O sinal global de um orbital é arbitrário. O 2s hidrogenoide é
 * positivo por dentro do nó e NEGATIVO por fora; a parte de fora é a que se
 * soma ao lóbulo + do p. Trocando o sinal do 2s, o lóbulo grande aponta para +u,
 * como nos livros (que desenham o 2s todo positivo).
 */
export function hibridoSPn(n: 1 | 2 | 3, u: P3): Funcao {
  const a = Math.sqrt(1 / (n + 1));
  const b = Math.sqrt(n / (n + 1));
  return (x, y, z) => {
    const r = raio(x, y, z);
    return -a * N2 * (2 - r) * Math.exp(-r / 2) + b * N2 * (x * u[0] + y * u[1] + z * u[2]) * Math.exp(-r / 2);
  };
}

// ---------- catálogo ----------
export type Plano = 'xz' | 'xy' | 'yz';
export interface TipoOrbital {
  nome: string;
  f: Funcao;
  /** meia aresta da caixa de cálculo (a₀) */
  L: number;
  /** valor de |ψ| desenhado, como fração do maior |ψ| na caixa */
  fracao: number;
  /** plano do corte da versão leve (o que contém os lóbulos) */
  plano: Plano;
  /** posições dos núcleos */
  nucleos: P3[];
  /** o que olhar: nós e fases, em palavras próprias */
  nos: string;
}
const ATOMO: P3[] = [[0, 0, 0]];
const DOIS: P3[] = [[0, 0, -MEIA_DISTANCIA], [0, 0, MEIA_DISTANCIA]];
export const ORBITAIS: Record<string, TipoOrbital> = {
  '1s': { nome: '1s', f: ao['1s'], L: 4, fracao: 0.1, plano: 'xz', nucleos: ATOMO, nos: 'Nenhum nó: uma esfera, de uma só fase.' },
  '2s': { nome: '2s', f: ao['2s'], L: 11, fracao: 0.04, plano: 'xz', nucleos: ATOMO, nos: 'Um nó radial (uma esfera em r = 2a₀ no hidrogênio): por dentro uma fase, por fora a outra.' },
  '2px': { nome: '2pₓ', f: ao['2px'], L: 9, fracao: 0.25, plano: 'xz', nucleos: ATOMO, nos: 'Um plano nodal (yz): os dois lóbulos têm fases opostas.' },
  '2py': { nome: '2p_y', f: ao['2py'], L: 9, fracao: 0.25, plano: 'yz', nucleos: ATOMO, nos: 'Um plano nodal (xz): os dois lóbulos têm fases opostas.' },
  '2pz': { nome: '2p_z', f: ao['2pz'], L: 9, fracao: 0.25, plano: 'xz', nucleos: ATOMO, nos: 'Um plano nodal (xy): os dois lóbulos têm fases opostas.' },
  '3dz2': { nome: '3d_z²', f: ao['3dz2'], L: 18, fracao: 0.2, plano: 'xz', nucleos: ATOMO, nos: 'Uma superfície nodal em forma de cone (duplo, com a ponta no núcleo), que conta como dois nós angulares (Miessler, 5ª ed., p. 23): dois lóbulos no eixo z e um anel de fase oposta.' },
  '3dx2-y2': { nome: '3d_x²−y²', f: ao['3dx2-y2'], L: 18, fracao: 0.2, plano: 'xy', nucleos: ATOMO, nos: 'Dois planos nodais (diagonais): quatro lóbulos sobre os eixos x e y.' },
  '3dxy': { nome: '3d_xy', f: ao['3dxy'], L: 18, fracao: 0.2, plano: 'xy', nucleos: ATOMO, nos: 'Dois planos nodais (xz e yz): quatro lóbulos entre os eixos x e y.' },
  '3dxz': { nome: '3d_xz', f: ao['3dxz'], L: 18, fracao: 0.2, plano: 'xz', nucleos: ATOMO, nos: 'Dois planos nodais (xy e yz): quatro lóbulos entre os eixos x e z.' },
  '3dyz': { nome: '3d_yz', f: ao['3dyz'], L: 18, fracao: 0.2, plano: 'yz', nucleos: ATOMO, nos: 'Dois planos nodais (xy e xz): quatro lóbulos entre os eixos y e z.' },
  'σ1s': { nome: 'σ1s', f: mo['σ1s'], L: 5, fracao: 0.15, plano: 'xz', nucleos: DOIS, nos: 'Ligante: a densidade se acumula entre os núcleos; sem nó.' },
  'σ*1s': { nome: 'σ*1s', f: mo['σ*1s'], L: 5, fracao: 0.15, plano: 'xz', nucleos: DOIS, nos: 'Antiligante: um plano nodal entre os núcleos, perpendicular ao eixo.' },
  'σ2s': { nome: 'σ2s', f: mo['σ2s'], L: 12, fracao: 0.04, plano: 'xz', nucleos: DOIS, nos: 'Ligante, de simetria σ (cilíndrica em torno do eixo); os nós radiais do 2s continuam perto de cada núcleo.' },
  'σ*2s': { nome: 'σ*2s', f: mo['σ*2s'], L: 12, fracao: 0.04, plano: 'xz', nucleos: DOIS, nos: 'Antiligante: plano nodal entre os núcleos, além dos nós radiais do 2s.' },
  'σ2p': { nome: 'σ2p', f: mo['σ2p'], L: 11, fracao: 0.2, plano: 'xz', nucleos: DOIS, nos: 'Ligante: os lóbulos que se olham somam no meio; sobram dois lóbulos pequenos de fase oposta nas pontas.' },
  'σ*2p': { nome: 'σ*2p', f: mo['σ*2p'], L: 11, fracao: 0.2, plano: 'xz', nucleos: DOIS, nos: 'Antiligante: plano nodal entre os núcleos (no centro ψ = 0).' },
  'π2p': { nome: 'π2p', f: mo['π2p'], L: 11, fracao: 0.2, plano: 'xz', nucleos: DOIS, nos: 'Ligante: um plano nodal que CONTÉM o eixo da ligação; a densidade fica acima e abaixo dele.' },
  'π*2p': { nome: 'π*2p', f: mo['π*2p'], L: 11, fracao: 0.2, plano: 'xz', nucleos: DOIS, nos: 'Antiligante: o plano nodal do π e mais um entre os núcleos (quatro lóbulos).' },
};
/** Apelidos curtos do contrato: 's', 'p', 'd', 'sigma', 'pi'... */
const APELIDOS: Record<string, string> = { s: '2s', p: '2pz', d: '3dz2', sigma: 'σ2p', 'sigma*': 'σ*2p', pi: 'π2p', 'pi*': 'π*2p' };
export function orbital(tipo: string): TipoOrbital & { id: string } {
  const id = APELIDOS[tipo] ?? tipo;
  const o = ORBITAIS[id];
  if (!o) throw new Error(`Orbital "${tipo}" não existe no catálogo`);
  return { ...o, id };
}

// ---------- corte no plano: (u, v) → (x, y, z) ----------
export function noEspaco(plano: Plano, u: number, v: number): P3 {
  return plano === 'xz' ? [u, 0, v] : plano === 'xy' ? [u, v, 0] : [0, u, v];
}

// ============================================================
// Malha 3D: "marching tetrahedra" (tetraedros que marcham).
// A caixa vira uma grade de cubinhos; cada cubo vira 6 tetraedros; em cada
// tetraedro, onde o valor cruza o limite, nasce um triângulo (ou dois).
// É o primo simples do "marching cubes", sem tabela gigante.
// ============================================================
export interface Malha {
  posicoes: Float32Array;
  normais: Float32Array;
  triangulos: number;
}
export interface Lobulos {
  /** fase em que ψ > 0 */
  positivo: Malha;
  /** fase em que ψ < 0 */
  negativo: Malha;
  iso: number;
  L: number;
  nucleos: P3[];
}

// os 8 cantos do cubo e a divisão em 6 tetraedros que partilham a diagonal 0–6
const CANTOS: P3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
const TETRAS = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]];

/** Maior |ψ| numa grade (para escolher o limite como fração dele). */
function maiorValor(f: Funcao, L: number, N: number) {
  let m = 0;
  const h = (2 * L) / N;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let k = 0; k <= N; k++) m = Math.max(m, Math.abs(f(-L + i * h, -L + j * h, -L + k * h)));
  return m;
}

/** Isosuperfície de s·f = iso (s = +1 fase positiva, −1 negativa). */
export function isosuperficie(f: Funcao, L: number, N: number, iso: number, s: 1 | -1): Malha {
  const h = (2 * L) / N;
  const M = N + 1;
  const val = new Float32Array(M * M * M);
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) for (let k = 0; k < M; k++) {
    // a borda da caixa conta como "fora": as superfícies sempre fecham
    const borda = i === 0 || j === 0 || k === 0 || i === N || j === N || k === N;
    val[(i * M + j) * M + k] = borda ? -iso : s * f(-L + i * h, -L + j * h, -L + k * h) - iso;
  }
  const pos: number[] = [];
  const nor: number[] = [];
  const eps = h * 0.25;
  const g = (x: number, y: number, z: number) => s * f(x, y, z);
  const ponto = (a: P3, b: P3, va: number, vb: number) => {
    const t = va / (va - vb);
    const p: P3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    pos.push(...p);
    // normal = − gradiente (aponta para fora, onde |ψ| diminui)
    let nx = -(g(p[0] + eps, p[1], p[2]) - g(p[0] - eps, p[1], p[2]));
    let ny = -(g(p[0], p[1] + eps, p[2]) - g(p[0], p[1] - eps, p[2]));
    let nz = -(g(p[0], p[1], p[2] + eps) - g(p[0], p[1], p[2] - eps));
    const n = Math.hypot(nx, ny, nz) || 1;
    nx /= n; ny /= n; nz /= n;
    nor.push(nx, ny, nz);
  };
  const cp: P3[] = Array.from({ length: 8 }, () => [0, 0, 0]);
  const cv = new Array<number>(8);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
    let algumDentro = false;
    let algumFora = false;
    for (let c = 0; c < 8; c++) {
      const [di, dj, dk] = CANTOS[c];
      cv[c] = val[((i + di) * M + (j + dj)) * M + (k + dk)];
      cp[c] = [-L + (i + di) * h, -L + (j + dj) * h, -L + (k + dk) * h];
      if (cv[c] > 0) algumDentro = true; else algumFora = true;
    }
    if (!algumDentro || !algumFora) continue;
    for (const t of TETRAS) {
      const dentro = t.filter((c) => cv[c] > 0);
      const fora = t.filter((c) => cv[c] <= 0);
      if (dentro.length === 0 || fora.length === 0) continue;
      const corta = (a: number, b: number) => ponto(cp[a], cp[b], cv[a], cv[b]);
      if (dentro.length === 1 || fora.length === 1) {
        // um canto isolado: um triângulo com as três arestas que saem dele
        const [so, outros] = dentro.length === 1 ? [dentro[0], fora] : [fora[0], dentro];
        for (const o of outros) corta(so, o);
      } else {
        // dois dentro, dois fora: um quadrilátero = dois triângulos
        const [p, q] = dentro;
        const [r, u] = fora;
        corta(p, r); corta(p, u); corta(q, u);
        corta(p, r); corta(q, u); corta(q, r);
      }
    }
  }
  // Ordem dos vértices ("enrolamento"): o Three.js decide qual é a FRENTE do triângulo
  // pela ordem dos 3 vértices. Os tetraedros não garantem isso; então, para cada
  // triângulo, comparamos a normal da face com a normal do gradiente e, se estiverem
  // opostas, trocamos dois vértices. Sem isto, a superfície sai "pintada" de manchas escuras.
  for (let t = 0; t < pos.length; t += 9) {
    const ux = pos[t + 3] - pos[t], uy = pos[t + 4] - pos[t + 1], uz = pos[t + 5] - pos[t + 2];
    const vx = pos[t + 6] - pos[t], vy = pos[t + 7] - pos[t + 1], vz = pos[t + 8] - pos[t + 2];
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    const media = fx * (nor[t] + nor[t + 3] + nor[t + 6]) + fy * (nor[t + 1] + nor[t + 4] + nor[t + 7]) + fz * (nor[t + 2] + nor[t + 5] + nor[t + 8]);
    if (media < 0) {
      for (const arr of [pos, nor]) for (let k = 0; k < 3; k++) [arr[t + 3 + k], arr[t + 6 + k]] = [arr[t + 6 + k], arr[t + 3 + k]];
    }
  }
  return { posicoes: new Float32Array(pos), normais: new Float32Array(nor), triangulos: pos.length / 9 };
}

/** As duas fases do orbital (malhas 3D). N = pontos por aresta da grade (mais = mais liso e mais lento). */
export function lobulos(tipo: string, N = 40): Lobulos {
  const o = orbital(tipo);
  const iso = o.fracao * maiorValor(o.f, o.L, N);
  return {
    positivo: isosuperficie(o.f, o.L, N, iso, 1),
    negativo: isosuperficie(o.f, o.L, N, iso, -1),
    iso,
    L: o.L,
    nucleos: o.nucleos,
  };
}

// ============================================================
// Versão leve: o CONTORNO no plano do corte ("marching squares").
// ============================================================
export interface Contorno {
  /** linhas fechadas (u, v), em a₀; juntas formam a região da fase */
  linhas: [number, number][][];
  sinal: 1 | -1;
}
export interface Corte {
  plano: Plano;
  L: number;
  iso: number;
  fases: Contorno[];
  /** onde escrever + ou − (o ponto de maior |ψ| de cada lóbulo no plano) */
  marcas: { u: number; v: number; sinal: 1 | -1 }[];
  /** núcleos projetados no plano */
  nucleos: [number, number][];
}

/** Contorno de f no plano (u, v ∈ [−L, L]); `iso` em valor absoluto de ψ. */
export function contornoDeFuncao(f: Funcao, plano: Plano, L: number, iso: number, N = 120): Contorno[] {
  const h = (2 * L) / N;
  const M = N + 1;
  const psi = new Float64Array(M * M);
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) psi[i * M + j] = f(...noEspaco(plano, -L + i * h, -L + j * h));
  const fases: Contorno[] = [];
  for (const s of [1, -1] as const) {
    const val = (i: number, j: number) => (i === 0 || j === 0 || i === N || j === N ? -iso : s * psi[i * M + j] - iso);
    // pontos sobre as arestas: chave = aresta da grade (h = horizontal, v = vertical)
    const pontoNa = new Map<string, [number, number]>();
    const aresta = (i: number, j: number, lado: number): string => {
      // lado 0 = baixo, 1 = direita, 2 = cima, 3 = esquerda
      const [a, b, chave]: [[number, number], [number, number], string] =
        lado === 0 ? [[i, j], [i + 1, j], `h${i},${j}`] : lado === 1 ? [[i + 1, j], [i + 1, j + 1], `v${i + 1},${j}`] : lado === 2 ? [[i, j + 1], [i + 1, j + 1], `h${i},${j + 1}`] : [[i, j], [i, j + 1], `v${i},${j}`];
      if (!pontoNa.has(chave)) {
        const va = val(...a);
        const vb = val(...b);
        const t = va / (va - vb);
        pontoNa.set(chave, [-L + (a[0] + (b[0] - a[0]) * t) * h, -L + (a[1] + (b[1] - a[1]) * t) * h]);
      }
      return chave;
    };
    const segmentos: [string, string][] = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const c0 = val(i, j) > 0 ? 1 : 0, c1 = val(i + 1, j) > 0 ? 1 : 0, c2 = val(i + 1, j + 1) > 0 ? 1 : 0, c3 = val(i, j + 1) > 0 ? 1 : 0;
      const caso = c0 | (c1 << 1) | (c2 << 2) | (c3 << 3);
      if (caso === 0 || caso === 15) continue;
      const centroDentro = (val(i, j) + val(i + 1, j) + val(i + 1, j + 1) + val(i, j + 1)) / 4 > 0;
      const pares: Record<number, [number, number][]> = {
        1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[0, 2]], 11: [[1, 2]], 12: [[3, 1]], 13: [[0, 1]], 14: [[3, 0]],
        5: centroDentro ? [[0, 1], [2, 3]] : [[3, 0], [1, 2]],
        10: centroDentro ? [[3, 0], [1, 2]] : [[0, 1], [2, 3]],
      };
      for (const [a, b] of pares[caso]) segmentos.push([aresta(i, j, a), aresta(i, j, b)]);
    }
    // encadeia os segmentos em linhas fechadas
    const vizinhos = new Map<string, number[]>();
    segmentos.forEach(([a, b], k) => {
      for (const x of [a, b]) (vizinhos.get(x) ?? vizinhos.set(x, []).get(x)!).push(k);
    });
    const usado = new Uint8Array(segmentos.length);
    const linhas: [number, number][][] = [];
    for (let k0 = 0; k0 < segmentos.length; k0++) {
      if (usado[k0]) continue;
      usado[k0] = 1;
      const linha = [segmentos[k0][0], segmentos[k0][1]];
      for (;;) {
        const fim = linha[linha.length - 1];
        const prox = (vizinhos.get(fim) ?? []).find((k) => !usado[k]);
        if (prox === undefined) break;
        usado[prox] = 1;
        const [a, b] = segmentos[prox];
        linha.push(a === fim ? b : a);
      }
      if (linha.length > 3) linhas.push(linha.map((c) => pontoNa.get(c)!));
    }
    if (linhas.length) fases.push({ linhas, sinal: s });
  }
  return fases;
}

/** Corte do orbital do catálogo: contornos, marcas de fase e núcleos. */
export function corte(tipo: string, N = 120): Corte {
  const o = orbital(tipo);
  const iso = o.fracao * maiorValor(o.f, o.L, 40);
  const fases = contornoDeFuncao(o.f, o.plano, o.L, iso, N);
  // marcas: máximos locais de |ψ| no plano, um por lóbulo (os muito próximos se juntam)
  const n = 60;
  const h = (2 * o.L) / n;
  const v = (i: number, j: number) => o.f(...noEspaco(o.plano, -o.L + i * h, -o.L + j * h));
  const candidatos: { u: number; v: number; sinal: 1 | -1; a: number }[] = [];
  for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) {
    const x = v(i, j);
    const a = Math.abs(x);
    if (a < iso) continue;
    let max = true;
    for (let di = -1; di <= 1 && max; di++) for (let dj = -1; dj <= 1; dj++) if ((di || dj) && Math.abs(v(i + di, j + dj)) > a) { max = false; break; }
    if (max) candidatos.push({ u: -o.L + i * h, v: -o.L + j * h, sinal: x > 0 ? 1 : -1, a });
  }
  candidatos.sort((p, q) => q.a - p.a);
  const marcas: Corte['marcas'] = [];
  for (const c of candidatos) if (marcas.every((m) => Math.hypot(m.u - c.u, m.v - c.v) > o.L * 0.35)) marcas.push({ u: c.u, v: c.v, sinal: c.sinal });
  const nucleos = o.nucleos.map((p): [number, number] => (o.plano === 'xz' ? [p[0], p[2]] : o.plano === 'xy' ? [p[0], p[1]] : [p[1], p[2]]));
  return { plano: o.plano, L: o.L, iso, fases, marcas: marcas.slice(0, 8), nucleos };
}

/** Caminho SVG ("M x y L ... Z") de um contorno; `escala` em px por a₀, v cresce para cima. */
export function caminhoSVG(c: Contorno, escala: number): string {
  return c.linhas
    .map((l) => 'M' + l.map(([u, v]) => `${(u * escala).toFixed(1)} ${(-v * escala).toFixed(1)}`).join('L') + 'Z')
    .join('');
}
