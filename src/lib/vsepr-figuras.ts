// ============================================================
// vsepr-figuras.ts — MODELO PURO das três figuras novas do módulo 2 (VSEPR).
// A matemática fica AQUI, fora da tela; os componentes de src/components/vsepr/ só leem estas funções
// (mesmo princípio do Montador: trocar o desenho não mexe nos testes).
//
//   1. Repulsão entre pares: n pontos numa esfera se repelem (força ~ 1/d², como cargas iguais) e
//      escorregam sobre a esfera até o equilíbrio. É um MODELO DE PONTOS, não uma conta de química
//      quântica: serve para mostrar a ideia do VSEPR (pares se afastam o máximo possível; Miessler, 5ª ed., p. 51).
//      Os ângulos que sobram no equilíbrio batem com os "ângulos ideais" de src/data/vsepr.json.
//   2. Ângulos reais × ideais: só lê src/data/vsepr.json (CRC Handbook, 84ª ed.; NIST CCCBDB). Nenhum número novo.
//   3. Axial × equatorial: conta, na bipirâmide trigonal, quantos vizinhos ficam a 90° de cada posição
//      (Miessler, p. 53–54): é pura geometria.
// ============================================================
import vsepr from '../data/vsepr.json';

export type Vec = [number, number, number];

// ------------------------------------------------------------
// Utilidades de vetor
// ------------------------------------------------------------
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norma = (a: Vec) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: Vec): Vec => {
  const n = norma(a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** Ângulo entre dois vetores, em graus. */
export function anguloEntre(a: Vec, b: Vec): number {
  const c = Math.max(-1, Math.min(1, dot(unit(a), unit(b))));
  return (Math.acos(c) * 180) / Math.PI;
}

// ------------------------------------------------------------
// 1. REPULSÃO ENTRE PARES
// ------------------------------------------------------------
/** Gerador pseudoaleatório pequeno e determinístico (mulberry32): a mesma semente dá sempre o mesmo sorteio. */
function sorteador(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n posições sorteadas na esfera de raio 1 (mal espalhadas de propósito: é o "antes"). */
export function posicoesIniciais(n: number, semente: number): Vec[] {
  const r = sorteador(semente);
  const saida: Vec[] = [];
  for (let i = 0; i < n; i++) {
    // sorteia dentro de uma calota (o "bolo" de pares amontoados de um lado), depois normaliza
    saida.push(unit([r() * 2 - 1 + 0.9, r() * 2 - 1, r() * 2 - 1]));
  }
  return saida;
}

/** Força de repulsão em cada ponto, projetada na superfície da esfera (a parte radial não move ninguém). */
export function forcasTangenciais(pos: Vec[]): Vec[] {
  return pos.map((p, i) => {
    let f: Vec = [0, 0, 0];
    pos.forEach((q, j) => {
      if (i === j) return;
      const d = sub(p, q);
      const dist = Math.max(norma(d), 1e-6);
      const k = 1 / (dist * dist * dist); // vetor (p−q)/|d| vezes 1/d²
      f = [f[0] + d[0] * k, f[1] + d[1] * k, f[2] + d[2] * k];
    });
    const radial = dot(f, p);
    return [f[0] - radial * p[0], f[1] - radial * p[1], f[2] - radial * p[2]] as Vec;
  });
}

/** Energia de repulsão (soma de 1/d entre todos os pares; unidade arbitrária). Cai a cada passo. */
export function energia(pos: Vec[]): number {
  let e = 0;
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) e += 1 / norma(sub(pos[i], pos[j]));
  return e;
}

/** Um passo: cada ponto escorrega no sentido da força e volta à esfera. `dt` pequeno = movimento suave. */
export function passo(pos: Vec[], dt = 0.05): { pos: Vec[]; forcaMaxima: number } {
  const f = forcasTangenciais(pos);
  const novo = pos.map((p, i) => unit([p[0] + f[i][0] * dt, p[1] + f[i][1] * dt, p[2] + f[i][2] * dt]));
  return { pos: novo, forcaMaxima: Math.max(...f.map(norma)) };
}

/** Repete `passo` até a força máxima cair abaixo de `tol` (ou até `maxPassos`). */
export function relaxar(pos: Vec[], tol = 1e-6, maxPassos = 20000): { pos: Vec[]; passos: number } {
  let atual = pos;
  for (let k = 1; k <= maxPassos; k++) {
    const r = passo(atual);
    atual = r.pos;
    if (r.forcaMaxima < tol) return { pos: atual, passos: k };
  }
  return { pos: atual, passos: maxPassos };
}

/** Ângulos distintos entre todos os pares de pontos, com quantas vezes cada um aparece (arredondados a 0,1°). */
export function angulosDistintos(pos: Vec[]): { graus: number; quantos: number }[] {
  const mapa = new Map<number, number>();
  for (let i = 0; i < pos.length; i++)
    for (let j = i + 1; j < pos.length; j++) {
      const g = Math.round(anguloEntre(pos[i], pos[j]) * 10) / 10;
      mapa.set(g, (mapa.get(g) ?? 0) + 1);
    }
  return [...mapa.entries()].map(([graus, quantos]) => ({ graus, quantos })).sort((a, b) => a.graus - b.graus);
}

/** Linha de src/data/vsepr.json para n pares SEM pares isolados (AXn): arranjo e ângulos ideais (geometria, não medida). */
export function arranjoIdeal(n: number) {
  const g = vsepr.geometrias.find((x) => x.pares === n && x.isolados === 0);
  if (!g) throw new Error(`vsepr.json não tem arranjo de ${n} pares`);
  return { axe: g.axe, arranjo: g.arranjo, angulosIdeais: g.angulos_ideais as number[] };
}

// ------------------------------------------------------------
// 2. ÂNGULOS REAIS × IDEAIS (só dados do vsepr.json)
// ------------------------------------------------------------
export interface AnguloReal {
  formula: string;
  axe: string;
  isolados: number;
  nomeAngulo: string;
  ideal: number; // graus, do arranjo (geometria)
  real: number; // graus, medido
  desvio: number; // real − ideal (negativo = ângulo fechado)
  fonte: string;
  pagina: string;
  metodo: string; // 'CRC' ou 'NIST'
}

/** Ângulo real: do CRC quando ele lista; senão do NIST (CH₄ não está listado no CRC, que o dá só por simetria Td). */
export function anguloReal(formula: string): AnguloReal {
  const m = vsepr.moleculas.find((x) => x.formula === formula);
  if (!m) throw new Error(`vsepr.json não tem ${formula}`);
  const g = vsepr.geometrias.find((x) => x.axe === m.axe)!;
  const crc = m.crc.angulos?.[0];
  const nist = m.nist.angulos?.[0];
  const a = crc ?? nist;
  if (!a) throw new Error(`${formula}: sem ângulo medido em vsepr.json`);
  const ideal = g.angulos_ideais[0];
  return {
    formula,
    axe: m.axe,
    isolados: g.isolados,
    nomeAngulo: a.nome,
    ideal,
    real: a.valor,
    desvio: Math.round((a.valor - ideal) * 100) / 100,
    fonte: crc ? m.crc.fonte : m.nist.fonte,
    pagina: crc ? `CRC, p. ${m.crc.pagina_estrutura}` : 'NIST CCCBDB (o CRC dá o CH₄ só por simetria, p. 9-34)',
    metodo: crc ? 'CRC' : 'NIST',
  };
}

/** A série de número estéreo 4 usada na figura: 0, 1 e 2 pares isolados. */
export const SERIE_ESTEREO_4 = ['CH4', 'NH3', 'H2O'] as const;

// ------------------------------------------------------------
// 3. AXIAL × EQUATORIAL NA BIPIRÂMIDE TRIGONAL
// ------------------------------------------------------------
/** As 5 posições (geometria ideal): 0 e 1 são axiais (±z), 2, 3 e 4 equatoriais (a 120° entre si). */
export const POSICOES_BPT: { nome: string; tipo: 'axial' | 'equatorial'; v: Vec }[] = [
  { nome: 'axial de cima', tipo: 'axial', v: [0, 0, 1] },
  { nome: 'axial de baixo', tipo: 'axial', v: [0, 0, -1] },
  ...[0, 120, 240].map((g, k) => ({
    nome: `equatorial ${k + 1}`,
    tipo: 'equatorial' as const,
    v: [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180), 0] as Vec,
  })),
];

/** Quantas posições há a 90° exatos de uma posição (inclui todas, ocupadas ou não). */
export function vizinhosA90(i: number): number[] {
  return POSICOES_BPT.map((p, j) => ({ j, g: anguloEntre(POSICOES_BPT[i].v, p.v) }))
    .filter((x) => x.j !== i && Math.abs(x.g - 90) < 1e-6)
    .map((x) => x.j);
}

/** Para um conjunto de posições com par isolado: quantas repulsões pi–pi e pi–pl a 90° (as que mais pesam). */
export function contagem90(isolados: number[]): { piPi: number; piPl: number } {
  const set = new Set(isolados);
  let piPi = 0;
  let piPl = 0;
  for (const i of isolados)
    for (const j of vizinhosA90(i)) {
      if (set.has(j)) {
        if (i < j) piPi++; // cada par pi–pi é contado uma vez só
      } else piPl++;
    }
  return { piPi, piPl };
}

/** Todas as maneiras (sem repetir) de pôr k pares isolados nas 5 posições. */
export function arranjosPossiveis(k: number): number[][] {
  const saida: number[][] = [];
  const rec = (inicio: number, atual: number[]) => {
    if (atual.length === k) return void saida.push([...atual]);
    for (let i = inicio; i < 5; i++) rec(i + 1, [...atual, i]);
  };
  rec(0, []);
  return saida;
}

/** Descreve um arranjo: quantos pares isolados em posição axial e quantos em equatorial. */
export const perfil = (isolados: number[]) => ({
  axiais: isolados.filter((i) => POSICOES_BPT[i].tipo === 'axial').length,
  equatoriais: isolados.filter((i) => POSICOES_BPT[i].tipo === 'equatorial').length,
});

/**
 * Critério do Miessler (p. 54): descarta-se o que põe pares isolados a 90° entre si (pi–pi);
 * entre o que sobra, vence o de MENOS interações pi–pl a 90°. Devolve a chave de comparação (menor = melhor).
 */
export const custo = (isolados: number[]) => {
  const c = contagem90(isolados);
  return c.piPi * 1000 + c.piPl; // pi–pi pesa sempre mais que qualquer número de pi–pl (máx. 6)
};

/** O arranjo escolhido é o de menor custo entre todos os possíveis? */
export function ehOMelhor(isolados: number[]): boolean {
  const melhor = Math.min(...arranjosPossiveis(isolados.length).map(custo));
  return custo(isolados) === melhor;
}

/** Nome do formato (linha de vsepr.json) para k pares isolados na bipirâmide trigonal (5 pares no total). */
export function formatoDaBPT(k: number) {
  const g = vsepr.geometrias.find((x) => x.pares === 5 && x.isolados === k);
  if (!g) throw new Error(`sem AXE de 5 pares com ${k} isolados`);
  return { axe: g.axe, geometria: g.geometria };
}
