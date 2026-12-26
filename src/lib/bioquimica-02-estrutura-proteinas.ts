// Modelo puro do módulo 2 de Bioquímica: Ramachandran, hélice α, digestão de peptídeos, pareamento de dissulfetos (Anfinsen) e Hill (Mb/Hb).
import dados from '../data/bioquimica-02-estrutura-proteinas.json';

// ---------- Ramachandran (esquemático) ----------
export type Residuo = 'geral' | 'Gly' | 'Pro';
export type RegiaoRama = 'alfa-direita' | 'alfa-esquerda' | 'beta-antiparalela' | 'beta-paralela' | 'colageno' | 'permitida' | 'proibida';
export interface Ilha { id: string; nome: string; phi: number; psi: number; rphi: number; rpsi: number; fonte: string }
export const ILHAS = dados.ramachandran.ilhas as Ilha[];

/** Leva um ângulo para o intervalo (−180°, +180°]. */
export const normalizar = (g: number): number => { const r = ((g + 180) % 360 + 360) % 360 - 180; return r === -180 ? 180 : r; };

/** Menor diferença angular (com volta em ±180°). */
const dif = (a: number, b: number) => { const d = Math.abs(normalizar(a) - normalizar(b)); return Math.min(d, 360 - d); };

/** Zonas amplas "permitidas" para um resíduo geral (caixas esquemáticas; fronteiras reais: sem fonte conferida). */
function zonaPermitidaGeral(phi: number, psi: number): boolean {
  const betaAlto = phi <= -45 && (psi >= 90 || psi <= -165);
  const alfa = phi >= -160 && phi <= -45 && psi >= -70 && psi <= 10;
  const esquerda = phi >= 40 && phi <= 80 && psi >= 20 && psi <= 70;
  return betaAlto || alfa || esquerda;
}

function ilhaMaisProxima(phi: number, psi: number): Ilha | null {
  let melhor: Ilha | null = null; let dm = Infinity;
  for (const i of ILHAS) {
    const d = Math.hypot(dif(phi, i.phi) / i.rphi, dif(psi, i.psi) / i.rpsi);
    if (d <= 1 && d < dm) { melhor = i; dm = d; }
  }
  return melhor;
}

export function classificarRamachandran(phi_graus: number, psi_graus: number, residuo: Residuo = 'geral'): { regiao: RegiaoRama; choqueEsterico: boolean } {
  const phi = normalizar(phi_graus), psi = normalizar(psi_graus);
  if (residuo === 'Pro' && (phi < -100 || phi > -40)) return { regiao: 'proibida', choqueEsterico: true };
  const ilha = ilhaMaisProxima(phi, psi);
  if (ilha && !(residuo === 'Pro' && ilha.id === 'alfa-esquerda')) return { regiao: ilha.id as RegiaoRama, choqueEsterico: false };
  if (zonaPermitidaGeral(phi, psi)) return { regiao: 'permitida', choqueEsterico: false };
  if (residuo === 'Gly' && (zonaPermitidaGeral(normalizar(-phi), normalizar(-psi)) || ilhaMaisProxima(-phi, -psi))) return { regiao: 'permitida', choqueEsterico: false };
  return { regiao: 'proibida', choqueEsterico: true };
}

// ---------- Hélice α ----------
export const HELICE = dados.helice_alfa;
/** Comprimento (Å) de uma hélice α ideal contínua: n resíduos × 1,5 Å. */
export const comprimentoHelice_A = (n: number): number => n * HELICE.avanco_por_residuo_A;
/** Parceiro da ponte de H do C=O do resíduo i: o N–H do resíduo i+4 (se existir na cadeia de n resíduos). */
export const parceiroPonteH = (i: number, n: number): number | null => (i + 4 <= n ? i + 4 : null);
/** Número de pontes de H de uma hélice de n resíduos: cada C=O de 1 a n−4 faz uma. */
export const pontesH = (n: number): number => Math.max(0, n - 4);

// ---------- Digestão de peptídeos ----------
export type Reagente = 'tripsina' | 'quimotripsina' | 'cnbr';
const UM: Record<string, string> = { Ala: 'A', Arg: 'R', Asn: 'N', Asp: 'D', Cys: 'C', Gln: 'Q', Glu: 'E', Gly: 'G', His: 'H', Ile: 'I', Leu: 'L', Lys: 'K', Met: 'M', Phe: 'F', Pro: 'P', Ser: 'S', Thr: 'T', Trp: 'W', Tyr: 'Y', Val: 'V' };
const um = (r: string) => UM[r] ?? r;

/** Posições (índice do resíduo cujo lado C-terminal é cortado) para o reagente. */
export function sitiosDeClivagem(sequencia: string[], reagente: Reagente): number[] {
  const regra = dados.proteases[reagente];
  const cortes: number[] = [];
  for (let i = 0; i < sequencia.length - 1; i++) {
    if (regra.apos.includes(um(sequencia[i])) && !regra.bloqueio_se_segue.includes(um(sequencia[i + 1]))) cortes.push(i);
  }
  return cortes;
}

export function digerirPeptideo(sequencia: string[], reagente: Reagente): string[][] {
  const frag: string[][] = []; let ini = 0;
  for (const c of sitiosDeClivagem(sequencia, reagente)) { frag.push(sequencia.slice(ini, c + 1)); ini = c + 1; }
  frag.push(sequencia.slice(ini));
  return frag;
}

/** Degradação de Edman: o ciclo k (de 1) libera o PTH do resíduo k, contado do N-terminal. */
export const edmanCiclo = (sequencia: string[], ciclo: number): string | null => (ciclo >= 1 && ciclo <= sequencia.length ? sequencia[ciclo - 1] : null);

// ---------- Anfinsen ----------
/** Pareamentos possíveis de n cisteínas em n/2 pontes: (n−1)!! = (n−1)(n−3)…1. */
export function pareamentosDissulfeto(nCys: number): number {
  if (nCys % 2 !== 0 || nCys < 2) return 0;
  let p = 1; for (let k = nCys - 1; k > 1; k -= 2) p *= k;
  return p;
}
/** Se a oxidação ao acaso fosse equiprovável, só 1 pareamento em P é o nativo. */
export const fracaoNativaEmbaralhada = (nCys: number): number => 1 / pareamentosDissulfeto(nCys);

export type Procedimento = 'tirar-juntos' | 'oxidar-com-ureia' | 'so-ureia-sem-redutor';
/** Desfecho qualitativo do experimento de Anfinsen em cada procedimento. */
export function desfechoAnfinsen(p: Procedimento): { ativa: boolean; embaralhada: boolean } {
  if (p === 'tirar-juntos') return { ativa: true, embaralhada: false }; // sem ureia, as interações fracas guiam as Cys certas a se unirem
  if (p === 'oxidar-com-ureia') return { ativa: false, embaralhada: true }; // cadeia solta oxida ao acaso
  return { ativa: false, embaralhada: false }; // sem redutor as pontes nativas ficam, mas a ureia mantém a enzima desenovelada e inativa enquanto presente
}

// ---------- Hill (Mb e Hb) ----------
export const MB = dados.oxigenio.mioglobina;
export const HB = dados.oxigenio.hemoglobina;
export const OX = dados.oxigenio;

/** θ = p^n / (p^n + P50^n). */
export const saturacaoHill = (pO2_kPa: number, P50_kPa: number, nH: number): number => pO2_kPa ** nH / (pO2_kPa ** nH + P50_kPa ** nH);
/** Ordenada do gráfico de Hill: log10(θ/(1−θ)) em função de log10(pO₂); inclinação = nH. */
export const linearizacaoHill = (pO2_kPa: number, P50_kPa: number, nH: number): { x: number; y: number } => {
  const t = saturacaoHill(pO2_kPa, P50_kPa, nH);
  return { x: Math.log10(pO2_kPa), y: Math.log10(t / (1 - t)) };
};

/** P50 efetivo da Hb: Bohr (H⁺ desloca para a direita) e BPG, ambos parametrizados (ilustrativo). */
export function p50Efetivo(pH: number, bpg_mM: 0 | 5 | 8): number {
  return HB.P50_kPa * 10 ** (OX.bohr_expoente * (pH - 7.4)) * (OX.bpg_fator_P50 as Record<string, number>)[String(bpg_mM)];
}

export function transicaoTR(pO2_kPa: number, pH: number, bpg_mM: 0 | 5 | 8) {
  const p50 = p50Efetivo(pH, bpg_mM);
  return { thetaMb: saturacaoHill(pO2_kPa, MB.P50_kPa, MB.nH), thetaHb: saturacaoHill(pO2_kPa, p50, HB.nH), p50Efetivo_kPa: p50 };
}

/** Fração do O₂ transportado que a Hb entrega entre pulmões e tecidos: θ(pulmões) − θ(tecidos). */
export function entrega(pH_tecidos: number, bpg_mM: 0 | 5 | 8) {
  const p50 = p50Efetivo(pH_tecidos, bpg_mM);
  const tp = saturacaoHill(OX.pO2_pulmoes_kPa, p50, HB.nH), tt = saturacaoHill(OX.pO2_tecidos_kPa, p50, HB.nH);
  return { pulmoes: tp, tecidos: tt, entregue: tp - tt };
}
