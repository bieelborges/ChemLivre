// ============================================================
// simetria.ts — o MODELO PURO do módulo 3 (Simetria e grupos de ponto).
// Aqui fica toda a "química" (na verdade, a geometria) da simetria:
//   1. aplicar uma operação (E, Cn, σ, i, Sn) às coordenadas;
//   2. procurar, por conta numérica, todos os elementos de simetria;
//   3. classificar a molécula seguindo o fluxograma do livro
//      (Miessler, Fischer e Tarr, 5ª ed., Fig. 4.7, p. 81),
//      que está em src/data/simetria.json.
// Sem DOM e sem Svelte: as telas (src/components/simetria/) só LEEM
// estas funções. Trocar o desenho nunca muda a matemática.
//
// Analogia: é como conferir se um carimbo é simétrico. Giramos (ou
// espelhamos) o carimbo e vemos se cada ponto de tinta cai em cima
// de outro ponto de tinta da MESMA cor. Se todos caem, a operação é
// de simetria; se um só cai no vazio, não é.
// ============================================================
import dados from '../data/simetria.json';

// ---------- tipos ----------
/** Vetor 3D (x, y, z), em Å. */
export type Vec = [number, number, number];
export interface Atomo {
  el: string;
  x: number;
  y: number;
  z: number;
}
export interface Molecula {
  id: string;
  formula?: string;
  nome?: string;
  grupo?: string;
  atomos: Atomo[];
}
export type TipoOperacao = 'E' | 'Cn' | 'sigma' | 'i' | 'Sn';
/**
 * Uma operação de simetria.
 * - Cn: giro de k·360°/n em torno de `eixo` (k = 1 se omitido).
 * - sigma: reflexão no plano de vetor normal `normal`.
 * - i: inversão pelo centro.
 * - Sn: giro de k·360°/n em torno de `eixo` seguido de reflexão no plano perpendicular a ele.
 * Todos os elementos passam pelo centro da molécula (média das posições).
 * `infinito: true` marca um representante de um conjunto infinito (C∞ e ∞σv das moléculas lineares).
 */
export interface Operacao {
  tipo: TipoOperacao;
  n?: number;
  k?: number;
  eixo?: Vec;
  normal?: Vec;
  infinito?: boolean;
}

/**
 * Tolerância das comparações, em Å. As coordenadas do JSON têm 4 casas decimais e algumas
 * foram calculadas a partir de ângulos; 2·10⁻³ Å (0,002 Å) é folga de arredondamento, muito
 * menor que qualquer distância química. Um átomo deslocado em 0,05 Å já reprova (controle plantado).
 */
export const TOLERANCIA = 2e-3;
/** Maior ordem de eixo procurada (o maior das moléculas do módulo é C6, no benzeno). */
const N_MAX = 8;

// ---------- álgebra de vetores (pequena e explícita) ----------
const soma = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const esc = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = (a: Vec) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: Vec): Vec => esc(a, 1 / norma(a));
const dist = (a: Vec, b: Vec) => norma(sub(a, b));

/** Matriz 3×3 guardada por linhas. */
export type Matriz = [Vec, Vec, Vec];
const aplicarMatriz = (M: Matriz, v: Vec): Vec => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];
const multiplicar = (A: Matriz, B: Matriz): Matriz =>
  A.map((linha) => [0, 1, 2].map((j) => linha[0] * B[0][j] + linha[1] * B[1][j] + linha[2] * B[2][j])) as Matriz;
const determinante = (M: Matriz) => dot(M[0], cross(M[1], M[2]));
const traco = (M: Matriz) => M[0][0] + M[1][1] + M[2][2];
const IDENTIDADE: Matriz = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** Giro de `ang` radianos em torno do eixo unitário `u` (fórmula de Rodrigues). */
function matrizRotacao(u: Vec, ang: number): Matriz {
  const [x, y, z] = unit(u);
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const t = 1 - c;
  return [
    [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
    [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
    [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
  ];
}
/** Reflexão no plano de normal unitária `u`: v → v − 2(v·u)u. */
function matrizReflexao(u: Vec): Matriz {
  const n = unit(u);
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - 2 * n[i] * n[j])) as Matriz;
}

/** A matriz 3×3 de uma operação (é o que os livros chamam de "representação" da operação). */
export function matrizDaOperacao(op: Operacao): Matriz {
  const k = op.k ?? 1;
  switch (op.tipo) {
    case 'E':
      return IDENTIDADE;
    case 'i':
      return [[-1, 0, 0], [0, -1, 0], [0, 0, -1]];
    case 'sigma':
      return matrizReflexao(exigir(op.normal, 'normal'));
    case 'Cn':
      return matrizRotacao(exigir(op.eixo, 'eixo'), (2 * Math.PI * k) / exigir(op.n, 'n'));
    case 'Sn': {
      const eixo = exigir(op.eixo, 'eixo');
      return multiplicar(matrizReflexao(eixo), matrizRotacao(eixo, (2 * Math.PI * k) / exigir(op.n, 'n')));
    }
  }
}
function exigir<T>(v: T | undefined, nome: string): T {
  if (v === undefined) throw new Error(`simetria.ts: a operação precisa de "${nome}"`);
  return v;
}

// ---------- coordenadas relativas ao centro ----------
/** Centro da molécula: a média das posições. Toda operação de simetria o deixa parado
 *  (ela só troca átomos iguais de lugar), então todos os elementos passam por ele. */
export function centro(m: Molecula): Vec {
  const s = m.atomos.reduce<Vec>((acc, a) => soma(acc, [a.x, a.y, a.z]), [0, 0, 0]);
  return esc(s, 1 / m.atomos.length);
}
const posicoes = (m: Molecula): Vec[] => m.atomos.map((a) => [a.x, a.y, a.z]);
const relativas = (m: Molecula): Vec[] => {
  const c = centro(m);
  return posicoes(m).map((p) => sub(p, c));
};

/**
 * Procura, para cada átomo levado pela matriz, o átomo do MESMO elemento que está naquele lugar.
 * permutacao[i] = j: o átomo i foi para o lugar que era do átomo j; −1 se caiu num lugar vazio.
 */
function permutar(m: Molecula, M: Matriz, tol: number): { permutacao: number[]; relNovas: Vec[] } {
  const rel = relativas(m);
  const relNovas = rel.map((p) => aplicarMatriz(M, p));
  const permutacao = relNovas.map((p, i) => {
    let melhor = -1;
    let dMin = Infinity;
    rel.forEach((q, j) => {
      if (m.atomos[j].el !== m.atomos[i].el) return;
      const d = dist(p, q);
      if (d < dMin) [dMin, melhor] = [d, j];
    });
    return dMin <= tol ? melhor : -1;
  });
  return { permutacao, relNovas };
}

/**
 * Aplica a operação à molécula.
 * Devolve a permutação (quem foi para o lugar de quem) e as coordenadas novas (Å, no mesmo
 * referencial do JSON). Se a operação NÃO for de simetria, algum índice da permutação é −1.
 */
export function aplicarOperacao(m: Molecula, op: Operacao, tol = TOLERANCIA): { permutacao: number[]; coordenadas: Vec[] } {
  const { permutacao, relNovas } = permutar(m, matrizDaOperacao(op), tol);
  const c = centro(m);
  return { permutacao, coordenadas: relNovas.map((p) => soma(p, c)) };
}

/** Verdadeiro se a operação leva a molécula nela mesma (cada átomo sobre um átomo igual, sem repetir). */
export function ehOperacaoDeSimetria(m: Molecula, op: Operacao, tol = TOLERANCIA): boolean {
  const { permutacao } = aplicarOperacao(m, op, tol);
  return !permutacao.includes(-1) && new Set(permutacao).size === permutacao.length;
}

/**
 * Posições no meio da animação (t de 0 a 1), para as telas.
 * Cn: gira aos poucos; σ: cada átomo anda em linha reta até a imagem no espelho;
 * i: anda em linha reta pelo centro; Sn: primeira metade gira, segunda metade reflete.
 * Em t = 1 o resultado é exatamente o de aplicarOperacao.
 */
export function posicoesIntermediarias(m: Molecula, op: Operacao, t: number): Vec[] {
  const c = centro(m);
  const rel = relativas(m);
  const k = op.k ?? 1;
  const tt = Math.min(Math.max(t, 0), 1);
  let novas: Vec[];
  if (op.tipo === 'E') novas = rel;
  else if (op.tipo === 'Cn') novas = rel.map((p) => aplicarMatriz(matrizRotacao(op.eixo!, (tt * 2 * Math.PI * k) / op.n!), p));
  else if (op.tipo === 'i') novas = rel.map((p) => esc(p, 1 - 2 * tt));
  else if (op.tipo === 'sigma') {
    const u = unit(op.normal!);
    novas = rel.map((p) => sub(p, esc(u, 2 * tt * dot(p, u))));
  } else {
    const u = unit(op.eixo!);
    const giro = Math.min(tt * 2, 1);
    const refl = Math.max(tt * 2 - 1, 0);
    novas = rel.map((p) => {
      const g = aplicarMatriz(matrizRotacao(u, (giro * 2 * Math.PI * k) / op.n!), p);
      return sub(g, esc(u, 2 * refl * dot(g, u)));
    });
  }
  return novas.map((p) => soma(p, c));
}

// ---------- busca numérica dos elementos ----------
/** Molécula linear: todos os átomos sobre uma reta que passa pelo centro. */
export function ehLinear(m: Molecula, tol = TOLERANCIA): boolean {
  const rel = relativas(m);
  const ref = rel.find((p) => norma(p) > 0.1);
  if (!ref || m.atomos.length < 2) return false;
  const u = unit(ref);
  return rel.every((p) => norma(cross(p, u)) <= tol);
}

/** Põe o vetor num sentido padrão (primeira coordenada não nula positiva), para comparar direções. */
function canonico(v: Vec): Vec {
  const u = unit(v);
  const k = u.findIndex((c) => Math.abs(c) > 1e-6);
  const s = u[k] < 0 ? -1 : 1;
  return u.map((c) => (Math.abs(c) < 1e-9 ? 0 : c * s)) as Vec;
}
/** Direções candidatas a eixo ou normal de plano, tiradas da própria molécula:
 *  cada átomo, cada ponto médio e cada diferença entre dois átomos iguais,
 *  cada produto vetorial entre duas posições, e os eixos x, y, z. */
function direcoesCandidatas(m: Molecula): Vec[] {
  const rel = relativas(m);
  const brutos: Vec[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  rel.forEach((p, i) => {
    brutos.push(p);
    for (let j = i + 1; j < rel.length; j++) {
      brutos.push(cross(p, rel[j]));
      if (m.atomos[i].el === m.atomos[j].el) {
        brutos.push(soma(p, rel[j]));
        brutos.push(sub(p, rel[j]));
      }
    }
  });
  const unicas: Vec[] = [];
  for (const b of brutos) {
    if (norma(b) < 0.05) continue; // vetor curto demais: direção mal definida
    const u = canonico(b);
    if (!unicas.some((v) => Math.abs(dot(u, v)) > 1 - 1e-6)) unicas.push(u);
  }
  return unicas;
}

/** Um eixo encontrado: direção, maior n de Cn (1 = não é eixo de rotação) e maior n de Sn (0 = nenhum). */
export interface Eixo {
  eixo: Vec;
  cn: number;
  sn: number;
}
export interface Elementos {
  linear: boolean;
  eixos: Eixo[];
  /** normais dos planos de simetria */
  planos: Vec[];
  inversao: boolean;
}
export interface OperacaoDoGrupo {
  /** rótulo de Schoenflies, como no cabeçalho das tabelas de caracteres (C3, C5², S4, σ, i, E) */
  rotulo: string;
  matriz: Matriz;
  op: Operacao;
  permutacao: number[];
}

const mdc = (a: number, b: number): number => (b === 0 ? a : mdc(b, a % b));
const igualMatriz = (A: Matriz, B: Matriz) => A.every((l, i) => l.every((v, j) => Math.abs(v - B[i][j]) < 1e-3));
/** Ângulo x (em voltas, 0 a ½) → [n, k] com x = k/n e k, n primos entre si. */
function fracao(voltas: number): [number, number] | null {
  for (let n = 2; n <= 4 * N_MAX; n++) {
    const k = Math.round(voltas * n);
    if (k > 0 && Math.abs(voltas * n - k) < 1e-3 && mdc(k, n) === 1) return [n, k];
  }
  return null;
}
const expoente = (k: number) => (k === 1 ? '' : String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]));

/**
 * O caminho de volta: dada a matriz, qual é a operação? (Para as operações que aparecem
 * multiplicando outras: por exemplo, no SF6, C4(x)·C4(y) dá um C3 que a busca direta não viu.)
 * Rotação própria: o eixo sai da parte antissimétrica da matriz. Imprópria: −M é uma rotação.
 */
export function operacaoDaMatriz(M: Matriz): { op: Operacao; rotulo: string } {
  const propria = determinante(M) > 0;
  const R = propria ? M : (M.map((l) => esc(l, -1)) as Matriz);
  const phi = Math.acos(Math.min(1, Math.max(-1, (traco(R) - 1) / 2))); // ângulo da rotação R, de 0 a π
  let u: Vec = [0, 0, 1];
  if (Math.sin(phi) > 1e-3) {
    u = unit([R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]);
  } else if (phi > 1) {
    // giro de 180°: (R + I)/2 = u·uᵀ; a coluna de maior diagonal dá u
    const B = [0, 1, 2].map((j) => [0, 1, 2].map((i) => (R[i][j] + (i === j ? 1 : 0)) / 2) as Vec);
    const j = [0, 1, 2].reduce((a, b) => (B[b][b] > B[a][a] ? b : a), 0);
    u = unit(B[j]);
  }
  if (propria) {
    if (phi < 1e-3) return { op: { tipo: 'E' }, rotulo: 'E' };
    const [n, k] = fracao(phi / (2 * Math.PI)) ?? [0, 0];
    return { op: { tipo: 'Cn', n, k, eixo: u }, rotulo: `C${n}${expoente(k)}` };
  }
  if (phi < 1e-3) return { op: { tipo: 'i' }, rotulo: 'i' };
  if (Math.abs(phi - Math.PI) < 1e-3) return { op: { tipo: 'sigma', normal: u }, rotulo: 'σ' };
  // M = −R(u, φ) = σh·R(−u, π − φ): é um S_n em torno de −u
  const [n, k] = fracao((Math.PI - phi) / (2 * Math.PI)) ?? [0, 0];
  // n ímpar e k par: Sn^k com k par seria rotação PURA (Sn² = Cn²), então esta matriz imprópria é a mesma
  // operação escrita com o expoente ímpar n − k em torno do eixo oposto (σh·C5² em +u = σh·C5³ em −u = S5³).
  // É assim que o livro nomeia a classe (2S5³ na tabela D5h, Miessler, Apêndice C, p. 630).
  if (n % 2 === 1 && k % 2 === 0) return { op: { tipo: 'Sn', n, k: n - k, eixo: u }, rotulo: `S${n}${expoente(n - k)}` };
  return { op: { tipo: 'Sn', n, k, eixo: esc(u, -1) }, rotulo: `S${n}${expoente(k)}` };
}
/** Rótulo de Schoenflies de uma matriz 3×3 ortogonal (C3 vale para C3 e C3², como nas tabelas). */
export const rotuloDaMatriz = (M: Matriz) => operacaoDaMatriz(M).rotulo;

// Guarda o resultado da busca (as telas pedem várias vezes a mesma molécula).
const memoria = new WeakMap<Molecula, Map<number, OperacaoDoGrupo[]>>();

/**
 * TODAS as operações do grupo (não só os elementos): Cn, Cn², …; Sn e potências impróprias; σ; i; E.
 * Como acha: (1) testa giros, reflexões e Sn em torno das direções candidatas; (2) multiplica
 * as operações achadas entre si até não aparecer nenhuma nova ("fechamento" do grupo: o produto
 * de duas operações de simetria é outra operação de simetria, Miessler, Tab. 4.6, p. 90).
 * Moléculas lineares têm infinitas operações: devolve null.
 */
export function operacoesDoGrupo(m: Molecula, tol = TOLERANCIA): OperacaoDoGrupo[] | null {
  if (ehLinear(m, tol)) return null;
  const guardado = memoria.get(m)?.get(tol);
  if (guardado) return guardado;
  const candidatas: Operacao[] = [{ tipo: 'E' }, { tipo: 'i' }];
  for (const d of direcoesCandidatas(m)) {
    candidatas.push({ tipo: 'sigma', normal: d });
    for (let n = 2; n <= N_MAX; n++) candidatas.push({ tipo: 'Cn', n, eixo: d });
    for (let n = 3; n <= 2 * N_MAX; n++) candidatas.push({ tipo: 'Sn', n, eixo: d });
  }
  const achadas: Matriz[] = [];
  for (const op of candidatas) {
    if (!ehOperacaoDeSimetria(m, op, tol)) continue;
    const M = matrizDaOperacao(op);
    if (!achadas.some((A) => igualMatriz(A, M))) achadas.push(M);
  }
  // fechamento: multiplica tudo pelos geradores até estabilizar
  const grupo = [...achadas];
  for (let a = 0; a < grupo.length && grupo.length <= 240; a++) {
    for (const g of achadas) {
      const P = multiplicar(grupo[a], g);
      if (!grupo.some((A) => igualMatriz(A, P))) grupo.push(P);
    }
  }
  const saida: OperacaoDoGrupo[] = [];
  for (const M of grupo) {
    const { op, rotulo } = operacaoDaMatriz(M);
    const { permutacao } = permutar(m, M, tol);
    if (permutacao.includes(-1)) continue; // segurança: o produto saiu impreciso demais
    saida.push({ rotulo, matriz: M, op, permutacao });
  }
  if (!memoria.has(m)) memoria.set(m, new Map());
  memoria.get(m)!.set(tol, saida);
  return saida;
}

/** Ordem do grupo (quantas operações); Infinity para moléculas lineares. */
export function ordemDoGrupo(m: Molecula, tol = TOLERANCIA): number {
  return operacoesDoGrupo(m, tol)?.length ?? Infinity;
}

/** Procura todos os eixos, planos e o centro de inversão (o "inventário" da molécula). */
export function inventario(m: Molecula, tol = TOLERANCIA): Elementos {
  const inversao = ehOperacaoDeSimetria(m, { tipo: 'i' }, tol);
  if (ehLinear(m, tol)) {
    // Molécula linear: o eixo molecular é C∞ (gira qualquer ângulo) e todo plano que o contém
    // é σv (infinitos). Com i, há também σh e infinitos C2 perpendiculares (Miessler, p. 77 e 83).
    const rel = relativas(m);
    const u = canonico(rel.find((p) => norma(p) > 0.1)!);
    const perp = canonico(cross(u, Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
    return {
      linear: true,
      eixos: [{ eixo: u, cn: Infinity, sn: inversao ? Infinity : 0 }, ...(inversao ? [{ eixo: perp, cn: 2, sn: 0 }] : [])],
      planos: [perp, ...(inversao ? [u] : [])],
      inversao,
    };
  }
  const eixos: Eixo[] = [];
  const planos: Vec[] = [];
  const eixoDe = (d: Vec) => {
    const u = canonico(d);
    let e = eixos.find((x) => Math.abs(dot(x.eixo, u)) > 1 - 1e-4);
    if (!e) eixos.push((e = { eixo: u, cn: 1, sn: 0 }));
    return e;
  };
  for (const { op } of operacoesDoGrupo(m, tol)!) {
    if (op.tipo === 'Cn') {
      const e = eixoDe(op.eixo!);
      e.cn = Math.max(e.cn, op.n!);
    } else if (op.tipo === 'Sn') {
      const e = eixoDe(op.eixo!);
      e.sn = Math.max(e.sn, op.n!);
    } else if (op.tipo === 'sigma') {
      const u = canonico(op.normal!);
      if (!planos.some((q) => Math.abs(dot(q, u)) > 1 - 1e-4)) planos.push(u);
    }
  }
  return { linear: false, eixos, planos, inversao };
}

/**
 * Lista dos ELEMENTOS de simetria, como operações geradoras: E; um Cn (o de maior n) por eixo;
 * um Sn (o de maior n, sem contar S1 = σ e S2 = i) por eixo; um σ por plano; i se houver.
 * (Miessler, p. 78: usamos σ e i em vez de S1 e S2.) Ordem: eixos de maior n primeiro.
 */
export function elementosDeSimetria(m: Molecula, tol = TOLERANCIA): Operacao[] {
  const inv = inventario(m, tol);
  const ops: Operacao[] = [{ tipo: 'E' }];
  const inf = inv.linear ? { infinito: true } : {};
  const eixos = [...inv.eixos].sort((a, b) => b.cn - a.cn);
  // na molécula linear, C∞, os C2 perpendiculares e os σv são representantes de conjuntos infinitos
  for (const e of eixos) if (e.cn > 1) ops.push({ tipo: 'Cn', n: e.cn, eixo: e.eixo, ...inf });
  for (const e of [...eixos].sort((a, b) => b.sn - a.sn)) if (e.sn > 0) ops.push({ tipo: 'Sn', n: e.sn, eixo: e.eixo, ...inf });
  for (const p of inv.planos) ops.push({ tipo: 'sigma', normal: p, ...inf });
  if (inv.inversao) ops.push({ tipo: 'i' });
  return ops;
}

// ---------- classificação pelo fluxograma ----------
type No = { id: string; pergunta: string; sim: string | null; nao: string | null; passo?: number; tipo?: string; complemento?: boolean };
export const FLUXOGRAMA = dados.fluxograma as unknown as { inicio: string; nos: No[]; fonte: string };
const NOS = new Map(FLUXOGRAMA.nos.map((n) => [n.id, n]));
export const noDoFluxograma = (id: string) => NOS.get(id);

const paralelo = (a: Vec, b: Vec) => Math.abs(dot(unit(a), unit(b))) > 1 - 1e-4;
const perpendicular = (a: Vec, b: Vec) => Math.abs(dot(unit(a), unit(b))) < 1e-3;
const nome = (n: number) => (n === Infinity ? '∞' : String(n));

/** Uma resposta do aluno (ou do modelo) a um nó: sim/não ou, no passo 2, a ordem do eixo principal. */
export interface Resposta {
  no: string;
  /** true/false para perguntas sim/não; no nó "principal", a ordem n do eixo (número) */
  resposta: boolean | number;
  /** por quê, com o que a busca numérica encontrou (texto para a tela) */
  motivo: string;
}
export interface Classificacao {
  grupo: string;
  /** ids dos nós percorridos, na ordem */
  caminho: string[];
  respostas: Resposta[];
  /** eixo principal escolhido (só nos ramos de grupos C e D) */
  eixoPrincipal?: Eixo;
}
export interface OpcoesClassificar {
  tol?: number;
  /** Força o eixo principal (para mostrar o erro do aleno: um C2 perpendicular ao eixo C=C=C leva a D2). */
  eixoPrincipal?: Vec;
}

/**
 * Escolhe o eixo principal: o de maior n. Se houver vários de mesma ordem, prefere o que também
 * é eixo S2n. REGRA NOSSA, não do livro: o Miessler (p. 84) diz que qualquer um serve quando são
 * equivalentes; no aleno (D2d) os três C2 NÃO são equivalentes, e escolher um dos perpendiculares daria D2.
 */
export function escolherEixoPrincipal(m: Molecula, inv: Elementos, tol = TOLERANCIA): Eixo | undefined {
  const rot = inv.eixos.filter((e) => e.cn > 1);
  if (rot.length === 0) return undefined;
  const nMax = Math.max(...rot.map((e) => e.cn));
  const cand = rot.filter((e) => e.cn === nMax);
  return cand.find((e) => ehOperacaoDeSimetria(m, { tipo: 'Sn', n: 2 * nMax, eixo: e.eixo }, tol)) ?? cand[0];
}

/** Responde UM nó do fluxograma para a molécula, com o motivo. */
function responder(id: string, m: Molecula, inv: Elementos, principal: Eixo | undefined, tol: number): Resposta {
  const rot = inv.eixos.filter((e) => e.cn > 1);
  const nPlanos = inv.planos.length;
  const nC3 = rot.filter((e) => e.cn !== Infinity && e.cn % 3 === 0).length;
  const lista = () => {
    const partes: string[] = [];
    if (rot.length) partes.push(`${rot.length} eixo(s) de rotação`);
    if (nPlanos) partes.push(`${nPlanos} plano(s)`);
    if (inv.inversao) partes.push('centro de inversão');
    return partes.length ? partes.join(', ') : 'nenhum elemento além de E';
  };
  switch (id) {
    case 'baixa': {
      const sim = rot.length === 0 && nPlanos + (inv.inversao ? 1 : 0) <= 1;
      return { no: id, resposta: sim, motivo: sim ? `Sim: não há eixo de rotação; encontrado: ${lista()}.` : `Não: a molécula tem ${lista()}.` };
    }
    case 'baixa_E': {
      const sim = nPlanos === 0 && !inv.inversao;
      return { no: id, resposta: sim, motivo: sim ? 'Sim: nenhuma operação além de E leva a molécula nela mesma.' : `Não: há ${nPlanos ? 'um plano' : 'um centro de inversão'}.` };
    }
    case 'baixa_plano': {
      const sim = nPlanos === 1;
      return { no: id, resposta: sim, motivo: sim ? 'Sim: o único elemento além de E é um plano.' : 'Não: o único elemento além de E é o centro de inversão.' };
    }
    case 'alta': {
      const sim = inv.linear || nC3 >= 2;
      const motivo = inv.linear
        ? 'Sim: a molécula é linear (eixo C∞).'
        : sim
          ? `Sim: há ${nC3} eixos C3 (só os poliedros regulares têm vários).`
          : `Não: ${nC3 === 1 ? 'há um único eixo C3' : 'não há vários eixos C3'}, nem é linear.`;
      return { no: id, resposta: sim, motivo };
    }
    case 'alta_linear':
      return { no: id, resposta: inv.linear, motivo: inv.linear ? 'Sim: todos os átomos estão numa reta.' : 'Não: os átomos não estão todos numa reta.' };
    case 'alta_linear_i':
    case 'alta_c5':
    case 'alta_c4':
    case 'sh_D':
    case 'sh_C':
    case 'sd_D':
    case 'sv_C':
    case 's2n':
    case 'c2perp':
      return responderEixo(id, m, inv, principal, tol);
    case 'principal': {
      const n = principal!.cn;
      return { no: id, resposta: n, motivo: `O eixo de maior ordem é C${nome(n)}${principal!.sn === 2 * n ? ` (e é também S${2 * n}, por isso é ele o principal)` : ''}.` };
    }
  }
  throw new Error(`simetria.ts: nó desconhecido no fluxograma: ${id}`);
}
function responderEixo(id: string, m: Molecula, inv: Elementos, p: Eixo | undefined, tol: number): Resposta {
  const n = p?.cn ?? 1;
  switch (id) {
    case 'alta_linear_i':
      return { no: id, resposta: inv.inversao, motivo: inv.inversao ? 'Sim: cada átomo tem um igual do lado oposto do centro.' : 'Não: as duas pontas são diferentes.' };
    case 'alta_c5': {
      const sim = inv.eixos.some((e) => e.cn % 5 === 0);
      return { no: id, resposta: sim, motivo: sim ? 'Sim: há eixos C5 (icosaedro).' : 'Não: não há eixo C5.' };
    }
    case 'alta_c4': {
      const sim = inv.eixos.some((e) => e.cn % 4 === 0);
      return { no: id, resposta: sim, motivo: sim ? 'Sim: há eixos C4 (octaedro ou cubo).' : 'Não: os eixos são só C3 e C2 (tetraedro).' };
    }
    case 'c2perp': {
      const c2 = inv.eixos.filter((e) => e.cn % 2 === 0 && perpendicular(e.eixo, p!.eixo)).length;
      const sim = c2 >= n;
      return { no: id, resposta: sim, motivo: sim ? `Sim: há ${c2} eixos C2 perpendiculares ao C${n}.` : `Não: ${c2 === 0 ? 'nenhum eixo C2 é perpendicular' : `só ${c2} eixo(s) C2 perpendicular(es)`} ao C${n}.` };
    }
    case 'sh_D':
    case 'sh_C': {
      const sim = inv.planos.some((q) => paralelo(q, p!.eixo));
      return { no: id, resposta: sim, motivo: sim ? `Sim: há um plano perpendicular ao C${n}.` : `Não: nenhum plano é perpendicular ao C${n}.` };
    }
    case 'sd_D':
    case 'sv_C': {
      const k = inv.planos.filter((q) => perpendicular(q, p!.eixo)).length;
      const nomePl = id === 'sd_D' ? 'σd' : 'σv';
      return { no: id, resposta: k > 0, motivo: k > 0 ? `Sim: ${k} plano(s) ${nomePl} contêm o C${n}.` : `Não: nenhum plano contém o C${n}.` };
    }
    case 's2n': {
      const sim = ehOperacaoDeSimetria(m, { tipo: 'Sn', n: 2 * n, eixo: p!.eixo }, tol);
      return { no: id, resposta: sim, motivo: sim ? `Sim: o eixo C${n} é também S${2 * n}.` : `Não: o eixo C${n} não é S${2 * n}.` };
    }
  }
  throw new Error(id);
}

/** Troca o "n" de uma família (Dnh, Cnv, S2n…) pela ordem do eixo principal: Dnh com n = 3 → D3h. */
export function grupoDaFolha(folha: string, n: number): string {
  if (folha === 'S2n') return `S${2 * n}`;
  return folha.replace(/^([CD])n/, `$1${n}`);
}

/** Classifica a molécula percorrendo o fluxograma do JSON (Miessler, Fig. 4.7, p. 81). */
export function classificar(m: Molecula, opcoes: OpcoesClassificar = {}): Classificacao {
  const tol = opcoes.tol ?? TOLERANCIA;
  const inv = inventario(m, tol);
  let principal = escolherEixoPrincipal(m, inv, tol);
  if (opcoes.eixoPrincipal) {
    const forcado = inv.eixos.find((e) => e.cn > 1 && paralelo(e.eixo, opcoes.eixoPrincipal!));
    if (!forcado) throw new Error('simetria.ts: o eixo forçado não é eixo de rotação da molécula');
    principal = forcado;
  }
  const caminho: string[] = [];
  const respostas: Resposta[] = [];
  let atual: string | null = FLUXOGRAMA.inicio;
  while (atual && NOS.has(atual)) {
    const no: No = NOS.get(atual)!;
    caminho.push(atual);
    const r = responder(atual, m, inv, principal, tol);
    respostas.push(r);
    atual = r.resposta === false ? no.nao : no.sim;
  }
  if (!atual) throw new Error('simetria.ts: o fluxograma terminou sem grupo');
  return { grupo: grupoDaFolha(atual, principal?.cn ?? 1), caminho, respostas, eixoPrincipal: caminho.includes('principal') ? principal : undefined };
}

/**
 * Um elemento que a molécula NÃO tem, para a tela mostrar o que acontece quando a operação
 * não é de simetria (o erro também se ensina): os átomos caem em lugares vazios.
 * Procura nesta ordem: plano perpendicular a z, C2 em z, inversão, C2 em x, plano de normal x.
 */
export function elementoAusente(m: Molecula, tol = TOLERANCIA): Operacao | undefined {
  const tentativas: Operacao[] = [
    { tipo: 'sigma', normal: [0, 0, 1] },
    { tipo: 'Cn', n: 2, eixo: [0, 0, 1] },
    { tipo: 'i' },
    { tipo: 'Cn', n: 2, eixo: [1, 0, 0] },
    { tipo: 'sigma', normal: [1, 0, 0] },
    { tipo: 'Cn', n: 4, eixo: [0, 0, 1] },
  ];
  return tentativas.find((op) => !ehOperacaoDeSimetria(m, op, tol));
}

// ---------- nome de cada elemento (σh, σv, σd, C2′, C2″) ----------
/**
 * Nome do elemento como o livro escreve, em relação ao eixo principal (Miessler, p. 77; Tab. 4.5, nota 1, p. 89):
 * σh é perpendicular ao eixo principal; σv e σd o contêm. Quando há C2 perpendiculares, σv contém os C2′
 * (que passam por átomos) e σd fica entre eles (contém os C2″, que passam entre átomos). Sem C2 perpendiculares,
 * o livro também separa σv (pelos átomos) de σd (entre eles) nos Cnv de n par ≥ 4 (BrF5, C4v, Apêndice C, p. 627):
 * esse caso é tratado em nomeDoLivro (src/lib/simetria-visual.ts).
 * Nos grupos de alta simetria: Td só tem σd; no Oh, σh é perpendicular a um C4 e os outros são σd; no Ih, só "σ".
 */
export function nomeDoElemento(m: Molecula, op: Operacao, tol = TOLERANCIA): string {
  const inv = inventario(m, tol);
  const c = classificarComMemoria(m, tol);
  const alta = c.caminho.includes('alta_linear') && !inv.linear;
  const rel = relativas(m);
  const passaPorAtomo = (u: Vec) => rel.some((p) => norma(p) > 0.1 && norma(cross(p, u)) < 0.01);
  const p = c.eixoPrincipal?.eixo;
  const c2perp = p ? inv.eixos.filter((e) => e.cn % 2 === 0 && perpendicular(e.eixo, p)) : [];
  if (op.tipo === 'E' || op.tipo === 'i') return op.tipo;
  if (op.tipo === 'Cn' || op.tipo === 'Sn') {
    const base = `${op.tipo === 'Cn' ? 'C' : 'S'}${nome(op.n!)}`;
    if (inv.linear || alta || !p) return base;
    if (paralelo(op.eixo!, p)) return base;
    if (op.tipo === 'Cn' && op.n === 2 && perpendicular(op.eixo!, p)) return passaPorAtomo(op.eixo!) ? 'C2′' : 'C2″';
    return base;
  }
  // reflexões
  const n = op.normal!;
  if (inv.linear) return perpendicular(n, inv.eixos[0].eixo) ? 'σv' : 'σh';
  if (alta) {
    if (c.grupo === 'Td') return 'σd';
    if (c.grupo === 'Oh') return inv.eixos.some((e) => e.cn === 4 && paralelo(e.eixo, n)) ? 'σh' : 'σd';
    return 'σ';
  }
  if (!p) return 'σ';
  if (paralelo(n, p)) return 'σh';
  if (c2perp.length === 0) return 'σv';
  // contém um C2′ (que passa por átomos)? então é σv; senão, σd
  const contemC2linha = c2perp.some((e) => perpendicular(e.eixo, n) && passaPorAtomo(e.eixo));
  return contemC2linha ? 'σv' : 'σd';
}
const memoriaClass = new WeakMap<Molecula, Classificacao>();
function classificarComMemoria(m: Molecula, tol: number): Classificacao {
  if (tol === TOLERANCIA && memoriaClass.has(m)) return memoriaClass.get(m)!;
  const c = classificar(m, { tol });
  if (tol === TOLERANCIA) memoriaClass.set(m, c);
  return c;
}

// ---------- ligações, só para o desenho ----------
/**
 * Pares de átomos ligados, pela distância. Serve só para desenhar os bastões; a simetria não depende disto.
 * Regra: (1) d < 1,25 × (r₁ + r₂), com os raios covalentes em Å; (2) para cada par de elementos
 * (B–B, C–H…), só contam as distâncias até 1,2 × a menor delas. A regra 2 evita ligar átomos
 * vizinhos de segunda ordem quando a escala é ilustrativa (o [B12H12]²⁻ do JSON).
 */
export function ligacoesPorDistancia(m: Molecula, raio: (el: string) => number): [number, number][] {
  const p = posicoes(m);
  const cand: { i: number; j: number; d: number; par: string }[] = [];
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++) {
      const d = dist(p[i], p[j]);
      if (d < 1.25 * (raio(m.atomos[i].el) + raio(m.atomos[j].el))) cand.push({ i, j, d, par: [m.atomos[i].el, m.atomos[j].el].sort().join('-') });
    }
  const menor = new Map<string, number>();
  for (const c of cand) menor.set(c.par, Math.min(menor.get(c.par) ?? Infinity, c.d));
  return cand.filter((c) => c.d <= 1.2 * menor.get(c.par)!).map((c) => [c.i, c.j]);
}

// ---------- acesso aos dados ----------
export type MoleculaDoModulo = Molecula & { formula: string; nome: string; grupo: string; grupo_no_livro: string; geometria: string; notas?: string };
export const MOLECULAS = dados.moleculas as unknown as MoleculaDoModulo[];
export const molecula = (id: string) => MOLECULAS.find((m) => m.id === id);
export interface TabelaDeCaracteres {
  grupo: string;
  ordem: number | null;
  operacoes: string[];
  tamanho_das_classes: number[] | null;
  irreps: { nome: string; caracteres: (number | string)[]; funcoes?: string }[];
  fonte: string;
  nota?: string;
}
export const TABELAS = dados.tabelas_de_caracteres as unknown as TabelaDeCaracteres[];
export const tabelaDe = (grupo: string) => TABELAS.find((t) => t.grupo === grupo);

/**
 * Nome de cada átomo para a tela: o símbolo, numerado dentro do mesmo elemento quando há mais de um
 * (água: O, H1, H2; amônia: N, H1, H2, H3), como nos livros. O número viaja com o átomo nas operações.
 */
export function rotulosDosAtomos(m: Molecula): string[] {
  const total = new Map<string, number>();
  for (const a of m.atomos) total.set(a.el, (total.get(a.el) ?? 0) + 1);
  const visto = new Map<string, number>();
  return m.atomos.map((a) => {
    const k = (visto.get(a.el) ?? 0) + 1;
    visto.set(a.el, k);
    return total.get(a.el)! > 1 ? `${a.el}${k}` : a.el;
  });
}
