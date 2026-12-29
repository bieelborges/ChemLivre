// Modelo puro do módulo 6 de Química Geral: triângulo de ligação, par iônico, curva do H₂, estruturas de Lewis e soma de dipolos.
import dados from '../data/quimica-geral-06-ligacoes.json';
import atomos from '../data/estrutura-atomica.json';

export { dados };
interface Elemento { simbolo: string; nome: string; eletronegatividade_pauling: number | null }
export function chi(s: string): number {
  const v = (atomos.elementos as Elemento[]).find((x) => x.simbolo === s)?.eletronegatividade_pauling;
  if (v == null) throw new Error(`Sem eletronegatividade: ${s}`);
  return v;
}
export const nomeDe = (s: string) => (atomos.elementos as Elemento[]).find((x) => x.simbolo === s)!.nome;
export const metal = (s: string) => dados.metais.includes(s);

// ---------- 1. Triângulo de ligação ----------
export type Tipo = 'metálica' | 'iônica' | 'covalente apolar' | 'covalente polar';
export interface Par { delta: number; media: number; tipo: Tipo; excecao: boolean }
/** Metal com metal: metálica. Metal com não metal e Δχ > 1,7: iônica. O resto: covalente. `excecao`: Δχ > 1,7 sem metal (HF). */
export function classificar(a: string, b: string): Par {
  const delta = Math.abs(chi(a) - chi(b)), media = (chi(a) + chi(b)) / 2, grande = delta > dados.regra_ionica.delta;
  const n = [a, b].filter(metal).length;
  const tipo: Tipo = n === 2 ? 'metálica' : n === 1 && grande ? 'iônica' : delta < 0.005 ? 'covalente apolar' : 'covalente polar';
  return { delta, media, tipo, excecao: n === 0 && grande };
}
/** Onde desenhar o par entre os átomos: 0 = meio, ±1 = em cima de um deles (+ = o da direita). Só para o desenho. */
export const desvioDoPar = (esq: string, dir: string) => Math.max(-1, Math.min(1, (chi(dir) - chi(esq)) / 2.2));

// ---------- 2. Par iônico Na⁺Cl⁻ ----------
const COULOMB = 138935.5; // kJ·pm/mol, para duas cargas unitárias
const N = dados.nacl;
export const custoDoEletron = N.ionizar_na_kJ - N.ganho_cl_kJ;
const FUNDO = N.energia_ligacao_kJ + custoDoEletron; // o que se libera ao juntar os íons
const EXP = 1 / (1 - (FUNDO * N.distancia_pm) / COULOMB); // expoente de Born que põe o mínimo na distância e na energia medidas
/** Energia do par de íons (kJ/mol) em relação aos átomos neutros separados. */
export function energiaPar(rPm: number): number {
  const k = COULOMB / N.distancia_pm;
  return custoDoEletron - COULOMB / rPm + (k / EXP) * (N.distancia_pm / rPm) ** EXP;
}

// ---------- 3. Curva do H₂ (Morse) ----------
const H = dados.h2;
// ½hν = 26 kJ/mol dá a frequência; com a massa reduzida e o fundo do poço sai o parâmetro a, em pm⁻¹.
const omega = (2 * H.vibracao_kJ * 1000) / (6.02214e23 * 1.054572e-34);
const A_MORSE = omega * Math.sqrt((0.503913 * 1.660539e-27 * 6.02214e23) / (2 * H.fundo_kJ * 1000)) * 1e-12;
export const energiaH2 = (rPm: number) => H.fundo_kJ * ((1 - Math.exp(-A_MORSE * (rPm - H.distancia_pm))) ** 2 - 1);

// ---------- 4. Lewis ----------
export interface Molecula { id: string; formula: string; atomos: { el: string; valencia: number }[]; ligacoes: number[][] }
export const MOLECULAS = dados.lewis as Molecula[];
export interface Montagem { ligs: number[]; livres: number[] }
export const paresTotais = (m: Molecula) => m.atomos.reduce((s, a) => s + a.valencia, 0) / 2;
export const vazia = (m: Molecula): Montagem => ({ ligs: m.ligacoes.map(() => 0), livres: m.atomos.map(() => 0) });
export const paresUsados = (g: Montagem) => [...g.ligs, ...g.livres].reduce((s, n) => s + n, 0);
const paresLigados = (m: Molecula, g: Montagem, i: number) => m.ligacoes.reduce((s, l, k) => s + (l.includes(i) ? g.ligs[k] : 0), 0);
export const eletronsEmVolta = (m: Molecula, g: Montagem, i: number) => 2 * (g.livres[i] + paresLigados(m, g, i));
export const alvoDe = (el: string) => (el === 'H' ? 2 : 8);
export const cargaFormal = (m: Molecula, g: Montagem, i: number) => m.atomos[i].valencia - 2 * g.livres[i] - paresLigados(m, g, i);
export type Situacao = 'faltam pares' | 'sem ligação' | 'camada incompleta' | 'cargas separadas' | 'pronta';
export function situacao(m: Molecula, g: Montagem): Situacao {
  if (paresUsados(g) < paresTotais(m)) return 'faltam pares';
  if (g.ligs.some((n) => n === 0)) return 'sem ligação';
  if (m.atomos.some((a, i) => eletronsEmVolta(m, g, i) !== alvoDe(a.el))) return 'camada incompleta';
  return m.atomos.some((_, i) => cargaFormal(m, g, i) !== 0) ? 'cargas separadas' : 'pronta';
}

// ---------- 6. Dipolos ----------
const rad = (g: number) => (g * Math.PI) / 180;
/** Dipolo efetivo de cada ligação O–H, tirado do valor medido da molécula. */
export const dipoloOH = dados.dipolos.H2O.mu_D / (2 * Math.cos(rad(dados.dipolos.H2O.angulo_graus / 2)));
export const somaDipolos = (anguloGraus: number) => Math.abs(2 * dipoloOH * Math.cos(rad(anguloGraus / 2)));
/** Parte da carga de um elétron que daria o dipolo medido, em % (1 e·pm = 0,0480320 D). */
export const caraterIonico = (muD: number, rPm: number) => (100 * muD) / (0.048032 * rPm);
