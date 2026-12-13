// ============================================================
// blocos-s-e-p-b-figuras.ts — a GEOMETRIA dos desenhos do módulo 8b, fora da tela.
//
// Cada esquema SVG (alótropos, arranjo AXₙEₘ) é calculado aqui a partir de regras geométricas e dos números do
// JSON (ângulo do O₃, distâncias do grafite, do O₈...). Assim o teste confere que o desenho não mente: o ângulo
// desenhado do O₃ é o da Tabela 8.12, a distância entre camadas do grafite guarda a razão da Tabela 8.8, etc.
// Coordenadas em "unidades de desenho"; o componente só escala e pinta.
// ============================================================
import { arranjoVSEPR } from './montagem.svelte';
import { numeroDe } from './blocos-s-e-p-b';

export interface P2 {
  x: number;
  y: number;
}
export interface P3 {
  x: number;
  y: number;
  z: number;
}
/** Ponto projetado: (x, y) na tela e a profundidade (maior = mais perto de quem olha). */
export interface Proj extends P2 {
  prof: number;
}

// ---------- projeção: gira um pouco em torno de y e de x e projeta na tela (ortográfica) ----------
const GIRO_Y = (28 * Math.PI) / 180;
const GIRO_X = (18 * Math.PI) / 180;
/** y do mundo para CIMA; na tela o y cresce para baixo, por isso o sinal. */
export function projetar(p: P3): Proj {
  const x1 = p.x * Math.cos(GIRO_Y) + p.z * Math.sin(GIRO_Y);
  const z1 = -p.x * Math.sin(GIRO_Y) + p.z * Math.cos(GIRO_Y);
  const y2 = p.y * Math.cos(GIRO_X) - z1 * Math.sin(GIRO_X);
  const z2 = p.y * Math.sin(GIRO_X) + z1 * Math.cos(GIRO_X);
  return { x: x1, y: -y2, prof: z2 };
}
const v = (a: [number, number, number], k = 1): P3 => ({ x: a[0] * k, y: a[1] * k, z: a[2] * k });

/** Arranjo AXₙEₘ do VSEPR (módulo 2) já projetado; null se o módulo 2 não cobre (mais de 6 domínios). */
export function arranjo2D(n: number, E: number, raio = 1): { ligantes: Proj[]; isolados: Proj[] } | null {
  const a = arranjoVSEPR(n, E);
  if (a.ligantes.length !== n) return null;
  return { ligantes: a.ligantes.map((d) => projetar(v(d, raio))), isolados: a.isolados.map((d) => projetar(v(d, raio))) };
}

// ---------- polígonos ----------
export function poligono(cx: number, cy: number, r: number, lados: number, rot = 0): P2[] {
  return Array.from({ length: lados }, (_, k) => {
    const a = rot + (2 * Math.PI * k) / lados;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
}
export const pontosSvg = (ps: P2[]) => ps.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

/** Folha de hexágonos (grafeno, camada do grafite): hexágonos de lado `a`, em colunas e linhas. */
export function redeHexagonal(colunas: number, linhas: number, a: number, x0 = 0, y0 = 0): P2[][] {
  const w = Math.sqrt(3) * a; // largura de um hexágono de "ponta para cima"
  const hexs: P2[][] = [];
  for (let l = 0; l < linhas; l++)
    for (let c = 0; c < colunas; c++) hexs.push(poligono(x0 + c * w + (l % 2 ? w / 2 : 0), y0 + l * 1.5 * a, a, 6, Math.PI / 6));
  return hexs;
}

/**
 * Grafite: duas camadas vistas de lado. A razão (distância entre camadas) / (C–C na camada) vem da Tabela 8.8
 * (335,4 / 141,5 pm). Devolve a altura entre as camadas para um lado de hexágono `a`.
 */
export function separacaoDoGrafite(a: number): number {
  const entre = 335.4;
  const cc = numeroDe('grafite', 'distância C–C') ?? 141.5;
  return (a * entre) / cc;
}

/**
 * "Bacia" do C₆₀: um pentágono com um hexágono em cada aresta (Miessler, p. 273). No plano, os hexágonos
 * vizinhos NÃO se encontram: sobra uma fresta, e é por isso que a folha precisa curvar para fechar.
 */
export function baciaC60(a: number, cx = 0, cy = 0): { pentagono: P2[]; hexagonos: P2[][]; fresta: number } {
  const rp = a / (2 * Math.sin(Math.PI / 5)); // raio do pentágono de lado a
  const pent = poligono(cx, cy, rp, 5, -Math.PI / 2);
  const hexs = pent.map((p, k) => {
    const q = pent[(k + 1) % 5];
    // centro do hexágono: do meio da aresta, para fora, a distância do apótema do hexágono
    const mx = (p.x + q.x) / 2;
    const my = (p.y + q.y) / 2;
    const nx = mx - cx;
    const ny = my - cy;
    const nn = Math.hypot(nx, ny);
    const ap = (Math.sqrt(3) / 2) * a;
    const c = { x: mx + (nx / nn) * ap, y: my + (ny / nn) * ap };
    const rot = Math.atan2(p.y - c.y, p.x - c.x);
    return poligono(c.x, c.y, a, 6, rot);
  });
  // fresta = ângulo que falta no vértice do pentágono: 360 − (108 + 120 + 120) = 12°
  return { pentagono: pent, hexagonos: hexs, fresta: 360 - (108 + 120 + 120) };
}

/** Diamante: um C, seus 4 vizinhos em tetraedro e os 3 vizinhos de cada um (as ligações do vizinho são as do centro invertidas). */
export function aglomeradoDiamante(d: number): { atomos: Proj[]; ligacoes: [number, number][] } {
  const dirs = arranjoVSEPR(4, 0).ligantes;
  const pts: P3[] = [{ x: 0, y: 0, z: 0 }];
  const lig: [number, number][] = [];
  dirs.forEach((u, i) => {
    const vi = { x: u[0] * d, y: u[1] * d, z: u[2] * d };
    pts.push(vi);
    const iv = pts.length - 1;
    lig.push([0, iv]);
    dirs.forEach((w, j) => {
      if (j === i) return;
      pts.push({ x: vi.x - w[0] * d, y: vi.y - w[1] * d, z: vi.z - w[2] * d });
      lig.push([iv, pts.length - 1]);
    });
  });
  return { atomos: pts.map(projetar), ligacoes: lig };
}

/** P₄: tetraedro regular de aresta `a`. */
export function tetraedroP4(a: number): Proj[] {
  const r = a / Math.sqrt(8 / 3); // raio do tetraedro para aresta a
  return arranjoVSEPR(4, 0).ligantes.map((u) => projetar(v(u, r)));
}

/** Molécula angular (O₃): o ângulo vem da Tabela 8.12 (116,8°). Devolve os 3 átomos (central no meio). */
export function angular(lado: number, anguloGraus = numeroDe('o3', 'ângulo') ?? 116.8): P2[] {
  const m = ((anguloGraus / 2) * Math.PI) / 180;
  return [
    { x: -lado * Math.sin(m), y: lado * Math.cos(m) },
    { x: 0, y: 0 },
    { x: lado * Math.sin(m), y: lado * Math.cos(m) },
  ];
}
/** Ângulo (graus) em B do trio A–B–C, para o teste. */
export function anguloEm(a: P2, b: P2, c: P2): number {
  const u = { x: a.x - b.x, y: a.y - b.y };
  const w = { x: c.x - b.x, y: c.y - b.y };
  return (Math.acos((u.x * w.x + u.y * w.y) / (Math.hypot(u.x, u.y) * Math.hypot(w.x, w.y))) * 180) / Math.PI;
}

/** ε-O₈: quatro O₂ paralelos nos cantos de um quadrado; razão 218/120 pm do livro (p. 286). */
export function unidadeO8(ligacao: number): { o2: [P2, P2][]; entre: number } {
  const dentro = 120;
  const fora = 218;
  const lado = (ligacao * fora) / dentro;
  const cantos: P2[] = [
    { x: 0, y: 0 },
    { x: lado, y: 0 },
    { x: lado, y: lado },
    { x: 0, y: lado },
  ];
  // cada O₂ fica "em pé" (perpendicular ao quadrado), visto em perspectiva: um átomo deslocado na diagonal
  const dx = ligacao * 0.5;
  const dy = -ligacao * 0.85;
  return { o2: cantos.map((c) => [c, { x: c.x + dx, y: c.y + dy }]), entre: lado };
}

/** Anel S₈ em coroa: 8 átomos num círculo, alternando acima e abaixo do plano médio. */
export function coroaS8(r: number, h: number): Proj[] {
  return Array.from({ length: 8 }, (_, k) => {
    const a = (2 * Math.PI * k) / 8;
    return projetar({ x: r * Math.cos(a), y: k % 2 ? h : -h, z: r * Math.sin(a) });
  });
}

/** Cadeia em zigue-zague (enxofre em cadeias): `n` átomos, passo `p`, amplitude `h`. */
export function zigueZague(n: number, p: number, h: number, x0 = 0, y0 = 0): P2[] {
  return Array.from({ length: n }, (_, k) => ({ x: x0 + k * p, y: y0 + (k % 2 ? -h : h) }));
}

/** Camada enrugada (fósforo preto): hexágonos "cadeira" lado a lado; vértices alternam para cima e para baixo. */
export function camadaEnrugada(n: number, a: number, x0 = 0, y0 = 0): P2[][] {
  const w = Math.sqrt(3) * a;
  return Array.from({ length: n }, (_, k) =>
    poligono(x0 + k * w, y0, a, 6, Math.PI / 6).map((p, i) => ({ x: p.x, y: y0 + (p.y - y0) * 0.45 + (i % 2 ? -a * 0.35 : a * 0.35) })),
  );
}
