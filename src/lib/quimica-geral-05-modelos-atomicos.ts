// Modelo puro do módulo 5 de Química Geral: espalhamento de α, isótopos, espectro do hidrogênio e fita periódica.
import dados from '../data/quimica-geral-05-modelos-atomicos.json';
import atomos from '../data/estrutura-atomica.json';

export { dados };
interface Elemento { Z: number; simbolo: string; nome: string; massa_atomica: number; bloco: string }
const LISTA = (Array.isArray(atomos.elementos) ? atomos.elementos : Object.values(atomos.elementos)) as Elemento[];
export const elemento = (s: string): Elemento => {
  const e = LISTA.find((x) => x.simbolo === s);
  if (!e) throw new Error(`Elemento desconhecido: ${s}`);
  return e;
};
export const elementoPorZ = (Z: number): Elemento | undefined => LISTA.find((x) => x.Z === Z);

// ---------- 1. Partícula α e carga positiva ----------
export interface Trajetoria { pontos: [number, number][]; anguloGraus: number }
/**
 * Caminho de uma α que chega pela esquerda na altura b, repelida por uma esfera de carga uniforme de raio R no centro.
 * dMin = distância mínima de um choque frontal contra carga pontual (unidades de desenho); velocidade inicial = 1, logo k = dMin/2.
 * Fora da esfera a força é k/r²; dentro, cresce em linha reta com r (lei de Gauss). É só para o desenho: a escala é exagerada.
 */
export function trajetoria(b: number, R: number, dMin: number, x0 = -130, rFim = 130): Trajetoria {
  const k = dMin / 2;
  let x = x0, y = b, vx = 1, vy = 0;
  const ac = (px: number, py: number): [number, number] => {
    const r = Math.hypot(px, py) || 1e-6, f = r >= R ? k / r ** 3 : k / R ** 3;
    return [f * px, f * py];
  };
  let [ax, ay] = ac(x, y);
  const pontos: [number, number][] = [[x, y]];
  let ult = 0;
  for (let i = 0; i < 40000; i++) {
    const r = Math.hypot(x, y), dt = Math.min(1, Math.max(0.01, r / 60));
    x += vx * dt + (ax * dt * dt) / 2; y += vy * dt + (ay * dt * dt) / 2;
    const [bx, by] = ac(x, y);
    vx += ((ax + bx) * dt) / 2; vy += ((ay + by) * dt) / 2; ax = bx; ay = by;
    ult += dt;
    if (ult > (r < 25 ? 0.8 : 4)) { pontos.push([x, y]); ult = 0; }
    if (Math.hypot(x, y) > rFim && x * vx + y * vy > 0) break;
  }
  pontos.push([x, y]);
  return { pontos, anguloGraus: (Math.abs(Math.atan2(vy, vx)) * 180) / Math.PI };
}
/** Desvio por carga pontual, com α vinda de muito longe: θ = 2·arctan[d/(2b)]. Usado só para conferir o integrador. */
export const desvioPontual = (b: number, dMin: number) => (2 * Math.atan(dMin / (2 * Math.abs(b))) * 180) / Math.PI;

// ---------- 2. Isótopos ----------
export interface Isotopo { elemento: string; Z: number; A: number; massa_u: number; abundancia_pct: number }
export const isotoposDe = (s: string): Isotopo[] => dados.isotopos.itens.filter((i) => i.elemento === s);
export function massaMedia(itens: { massa_u: number; abundancia_pct: number }[]): number {
  const total = itens.reduce((s, i) => s + i.abundancia_pct, 0);
  return itens.reduce((s, i) => s + i.massa_u * i.abundancia_pct, 0) / total;
}
export type Situacao = 'vazio' | 'natural' | 'fora-da-tabela';
export function situacaoNuclideo(p: number, n: number): Situacao {
  if (p === 0) return 'vazio';
  const lista = (dados.nuclideos_naturais.A_por_Z as Record<string, number[]>)[String(p)] ?? [];
  return lista.includes(p + n) ? 'natural' : 'fora-da-tabela';
}

// ---------- 3. Hidrogênio ----------
const { R_nm, hc_eV_nm } = dados.hidrogenio;
/** λ em nm da linha entre os níveis a e b (ordem indiferente). */
export function comprimentoRydberg(a: number, b: number): number {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  if (lo < 1 || lo === hi) throw new Error('Os níveis têm de ser diferentes e ≥ 1');
  return 1 / (R_nm * (1 / lo ** 2 - (hi === Infinity ? 0 : 1 / hi ** 2)));
}
export const energiaNivel = (n: number) => (n === Infinity ? 0 : -(hc_eV_nm * R_nm) / n ** 2); // eV
export const energiaSalto = (a: number, b: number) => Math.abs(energiaNivel(a) - energiaNivel(b));
export type Regiao = 'ultravioleta' | 'visível' | 'infravermelho';
/** Limites usuais do visível: 380 a 780 nm. */
export const regiao = (nm: number): Regiao => (nm < 380 ? 'ultravioleta' : nm > 780 ? 'infravermelho' : 'visível');

// ---------- 4. Fita de Mendeleev ----------
export interface Carta { simbolo: string; ligacoes: number }
export const FITA: Carta[] = dados.fita_mendeleev.cartas;
export interface Casa { carta: Carta | null; linha: number; coluna: number }
/** Dobra a fita em linhas de `largura`; `vagas` casas vazias entram entre o Ca e o As. */
export function dobrar(largura: number, vagas: number): Casa[] {
  const i = FITA.findIndex((c) => c.simbolo === 'As');
  const seq: (Carta | null)[] = [...FITA.slice(0, i), ...Array<null>(vagas).fill(null), ...FITA.slice(i)];
  return seq.map((carta, k) => ({ carta, linha: Math.floor(k / largura), coluna: k % largura }));
}
/** Colunas em que todas as cartas prendem o mesmo número de H (com pelo menos duas cartas). */
export function colunasIguais(casas: Casa[], largura: number): number[] {
  return Array.from({ length: largura }, (_, c) => c).filter((c) => {
    const v = casas.filter((k) => k.coluna === c && k.carta).map((k) => k.carta!.ligacoes);
    return v.length > 1 && v.every((x) => x === v[0]);
  });
}
