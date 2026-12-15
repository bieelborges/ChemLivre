// ============================================================
// instrumental-voltametria.ts — modelo puro do M12 da Instrumental (voltametria e polarografia).
// Sem tela: os componentes de src/components/instrumental-voltametria/ só LEEM daqui.
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 25 (onda reversível, Eq. 25-11 a 25-13, p. 574–575; ΔEp = 0,0592/n, p. 580; pulso, p. 586–588;
// redissolução, p. 590–591); Skoog-Fund8 (Eq. 23.15 e 23.16, p. 706). Números: src/data/instrumental-voltametria.json.
// Química: (1) onda estacionária E = E½ − (0,05916/n) log[i/(i_l − i)] com i_l = nFADc/δ (camada de Nernst); (2) voltametria cíclica por
// DIFUSÃO SEMI-INFINITA: ∂C/∂T = ∂²C/∂X² em variáveis sem dimensão, com condição de Nernst (reversível) ou de Butler–Volmer (k⁰ finito)
// na superfície, resolvida por diferenças finitas explícitas; a forma da curva é universal e só a escala (√v) e Λ = k⁰/√(Dσ) mudam;
// (3) redissolução: carga depositada ∝ tempo (fluxo estacionário da camada de Nernst), fração depositada pequena (p. 590).
// ============================================================
import dados from '../data/instrumental-voltametria.json';
import { FARADAY, INCLINACAO_NERNST } from './redox';
import { adicaoUmPonto } from './analitica-calibracao';

export { fmt, cientifico } from './analitica-atividade';
export { FARADAY, INCLINACAO_NERNST };
export { adicaoUmPonto };

export const DADOS = dados;
/** F/(RT) em V⁻¹ a 25 °C, tirado de INCLINACAO_NERNST = ln10·RT/F (redox.ts). */
export const F_RT = Math.LN10 / INCLINACAO_NERNST;

// ---------- onda voltamétrica estacionária (voltametria hidrodinâmica) ----------
/** Corrente limite i_l = n·F·A·D·c/δ (A; A em cm², D em cm²/s, c em mol/cm³, δ em cm): c_A⁰ → 0 na superfície, gradiente c/δ (Inst5, p. 571–575). */
export const correnteLimite = (n: number, aCm2: number, dCm2s: number, cMolCm3: number, deltaCm: number): number =>
  (n * FARADAY * aCm2 * dCm2s * cMolCm3) / deltaCm;

/** Corrente (catódica, positiva como no livro) na onda reversível: inverte a Eq. 25-13, i = i_l·10^x/(1+10^x), x = n(E½ − E)/0,05916. */
export function ondaVoltametricaHidrodinamica(e: number, eMeiaOnda: number, n: number, iLimite: number): number {
  const x = (n * (eMeiaOnda - e)) / INCLINACAO_NERNST;
  if (x > 300) return iLimite;
  if (x < -300) return 0;
  const p = 10 ** x;
  return (iLimite * p) / (1 + p);
}
/** Eq. 25-13 (p. 575): potencial aplicado para uma corrente i entre 0 e i_l. */
export function potencialDaOnda(i: number, eMeiaOnda: number, n: number, iLimite: number): number {
  if (i <= 0 || i >= iLimite) throw new Error('i precisa estar entre 0 e i_l');
  return eMeiaOnda - (INCLINACAO_NERNST / n) * Math.log10(i / (iLimite - i));
}

// ---------- Randles–Ševčík ----------
/** i_p (A) = 2,686×10⁵ n^(3/2) A D^(1/2) v^(1/2) c a 25 °C (Fund8, Eq. 23.16, p. 706). A em cm², D em cm²/s, c em mol/cm³, v em V/s. */
export const randlesSevcik = (n: number, aCm2: number, dCm2s: number, cMolCm3: number, vVs: number): number =>
  dados.constantes.randles_sevcik * n ** 1.5 * aCm2 * Math.sqrt(dCm2s) * Math.sqrt(vVs) * cMolCm3;

/** ΔEp (V) esperado no limite reversível a 25 °C: 0,0592/n (Inst5, p. 580; Fund8, Eq. 23.15, p. 706). */
export const deltaEpReversivel = (n: number): number => dados.constantes.delta_ep_V_por_n / n;

// ---------- voltametria cíclica simulada ----------
export type Reversibilidade = 'reversivel' | 'quase-reversivel' | 'irreversivel';
export const CINETICAS = dados.cinetica.itens as { id: Reversibilidade; rotulo: string; k0_cm_s: number | null }[];
export const VELOCIDADES = dados.velocidades_mV_s;
const FE = dados.ferricianeto;

const DX = Math.sqrt(0.002 / 0.45); // passo espacial para DM = 0,45 (< 0,5, estável)
const DT = 0.002;
const THETA_J = Math.round(10 * dados.ferricianeto.janela_simulada_V * F_RT) / 10; // janela ±0,30 V a n = 1 → ±11,7 em nF(E−E°′)/RT
const X_PERFIL = 15; // distância (sem dimensão) guardada para o desenho do perfil
const SALTO = 40; // um ponto de curva e de perfil a cada 40 passos (ΔT = 0,08)
const NX = Math.ceil((6 * Math.sqrt(4 * THETA_J)) / DX) + 2;
const NPERFIL = Math.ceil(X_PERFIL / DX) + 1;

interface SimBruta {
  theta: Float64Array; chi: Float64Array; chiBase: Float64Array; T: Float64Array;
  /** perfis [Ox] sem dimensão (c/c*), um por ponto da curva decimada */
  perfis: Float32Array[]; indiceInversao: number;
}
const memoria = new Map<string, SimBruta>();

/** Resolve a difusão sem dimensão. lambda = null → Nernst; senão Butler–Volmer com Λ = k⁰/√(Dσ), α = 0,5. */
function simular(lambda: number | null): SimBruta {
  const chave = lambda === null ? 'nernst' : lambda.toPrecision(5);
  const guardada = memoria.get(chave);
  if (guardada) return guardada;
  const alfa = dados.constantes.alfa_transferencia;
  const nPassos = Math.round((4 * THETA_J) / DT);
  const nInv = Math.round((2 * THETA_J) / DT);
  const theta = new Float64Array(nPassos + 1);
  const chi = new Float64Array(nPassos + 1);
  const chiBase = new Float64Array(nPassos + 1);
  const T = new Float64Array(nPassos + 1);
  let c = new Float64Array(NX).fill(1);
  let cn = new Float64Array(NX).fill(1);
  let b = new Float64Array(NX).fill(1); // ramo "potencial mantido na inversão", só para a linha de base de i_pa
  let bn = new Float64Array(NX).fill(1);
  const DM = DT / (DX * DX);
  const perfis: Float32Array[] = [];
  const superficie = (th: number, c1: number, c2: number): number => {
    if (lambda === null) return 1 / (1 + Math.exp(-th));
    const k = lambda * Math.exp(-alfa * th);
    const e = Math.exp(th);
    return (k * e + (4 * c1 - c2) / (2 * DX)) / (k * (1 + e) + 3 / (2 * DX));
  };
  const fluxo = (a: Float64Array) => (-3 * a[0] + 4 * a[1] - a[2]) / (2 * DX);
  theta[0] = THETA_J; c[0] = superficie(THETA_J, c[1], c[2]);
  chi[0] = fluxo(c); chiBase[0] = chi[0];
  perfis.push(Float32Array.from(c.subarray(0, NPERFIL)));
  let indiceInversao = 0;
  for (let s = 1; s <= nPassos; s++) {
    const t = s * DT;
    theta[s] = s <= nInv ? THETA_J - t : -THETA_J + (t - 2 * THETA_J);
    T[s] = t;
    for (let i = 1; i < NX - 1; i++) cn[i] = c[i] + DM * (c[i - 1] - 2 * c[i] + c[i + 1]);
    cn[NX - 1] = 1;
    cn[0] = superficie(theta[s], cn[1], cn[2]);
    [c, cn] = [cn, c];
    chi[s] = fluxo(c);
    if (s === nInv) { b.set(c); indiceInversao = s; }
    if (s > nInv) {
      for (let i = 1; i < NX - 1; i++) bn[i] = b[i] + DM * (b[i - 1] - 2 * b[i] + b[i + 1]);
      bn[NX - 1] = 1;
      bn[0] = superficie(-THETA_J, bn[1], bn[2]);
      [b, bn] = [bn, b];
      chiBase[s] = fluxo(b);
    } else chiBase[s] = chi[s];
    if (s % SALTO === 0) perfis.push(Float32Array.from(c.subarray(0, NPERFIL)));
  }
  const r = { theta, chi, chiBase, T, perfis, indiceInversao };
  memoria.set(chave, r);
  return r;
}

/** Interpolação parabólica do extremo em torno do índice k. */
function extremo(y: Float64Array, k: number): { i: number; v: number } {
  const a = y[k - 1], b = y[k], c = y[k + 1];
  const den = a - 2 * b + c;
  const d = den === 0 ? 0 : (0.5 * (a - c)) / den;
  return { i: k + d, v: b - 0.25 * (a - c) * d };
}

export interface PerfisDifusao { xUm: number[]; ox: Float32Array[]; red: Float32Array[]; }
export interface VoltamogramaCiclico {
  /** potencial (V vs ECS) e corrente (µA; convenção IUPAC: anódica positiva) dos pontos decimados */
  potencial: number[]; corrente: number[]; tempo: number[];
  epc: number; epa: number; deltaEp: number;
  /** |i_pa|/|i_pc| com a linha de base do decaimento catódico (cronoamperometria em E_inversão) */
  ipcSobreIpa: number;
  ipc: number; ipa: number; ipRandles: number;
  indiceInversao: number; lambda: number | null;
  perfis: PerfisDifusao;
}

export interface OpcoesCiclico { aCm2?: number; dCm2s?: number; e0?: number; k0CmS?: number | null }

/**
 * Voltamograma cíclico simulado do par Ox + n e⁻ ⇌ Red, com só Ox no seio da solução (difusão semi-infinita, solução sem agitação).
 * v em mV/s, cAnalito em mM. Reversível → Nernst na superfície; senão k⁰ de `dados.cinetica` (ou de `opcoes.k0CmS`).
 */
export function voltamogramaCiclicoSimulado(vMvS: number, n: number, cAnalitoMM: number, reversibilidade: Reversibilidade, opcoes: OpcoesCiclico = {}): VoltamogramaCiclico {
  const A = opcoes.aCm2 ?? FE.area_cm2;
  const D = opcoes.dCm2s ?? FE.difusao_cm2_s;
  const e0 = opcoes.e0 ?? FE.e_formal_V_ecs;
  const k0 = opcoes.k0CmS !== undefined ? opcoes.k0CmS : (CINETICAS.find((x) => x.id === reversibilidade)?.k0_cm_s ?? null);
  const v = vMvS / 1000;
  const sigma = n * F_RT * v; // s⁻¹
  const lambda = k0 === null ? null : k0 / Math.sqrt(D * sigma);
  // a janela sem dimensão é fixa (±11,7); em volts ela vale ±11,7/(n·F/RT)
  const sim = simular(lambda);
  const cMolCm3 = cAnalitoMM * 1e-6;
  const escalaI = n * FARADAY * A * cMolCm3 * Math.sqrt(D * sigma) * 1e6; // µA por unidade de χ
  const eDe = (th: number) => e0 + th / (n * F_RT);
  // picos no passo fino
  let kc = 1; for (let s = 1; s < sim.indiceInversao; s++) if (sim.chi[s] > sim.chi[kc]) kc = s;
  let ka = sim.indiceInversao + 1; for (let s = ka; s < sim.chi.length - 1; s++) if (sim.chi[s] < sim.chi[ka]) ka = s;
  const pc = extremo(sim.chi, kc), pa = extremo(sim.chi, ka);
  const thAt = (idx: number) => sim.theta[Math.floor(idx)] + (sim.theta[Math.min(sim.theta.length - 1, Math.floor(idx) + 1)] - sim.theta[Math.floor(idx)]) * (idx - Math.floor(idx));
  const epc = eDe(thAt(pc.i)), epa = eDe(thAt(pa.i));
  const chiBasePico = sim.chiBase[ka];
  const ipaCorr = Math.abs(pa.v - chiBasePico);
  const potencial: number[] = [], corrente: number[] = [], tempo: number[] = [];
  const nPontos = Math.floor((sim.chi.length - 1) / SALTO) + 1;
  for (let j = 0; j < nPontos; j++) {
    const s = j * SALTO;
    potencial.push(eDe(sim.theta[s]));
    corrente.push(-sim.chi[s] * escalaI);
    tempo.push(sim.T[s] / sigma);
  }
  const xPorUnidade = Math.sqrt(D / sigma) * 1e4; // µm por unidade de X
  const xUm = Array.from({ length: NPERFIL }, (_, i) => i * DX * xPorUnidade);
  const ox = sim.perfis;
  const red = sim.perfis.map((p) => Float32Array.from(p, (q) => 1 - q));
  return {
    potencial, corrente, tempo, epc, epa, deltaEp: epa - epc,
    ipcSobreIpa: ipaCorr / pc.v, ipc: pc.v * escalaI, ipa: ipaCorr * escalaI,
    ipRandles: randlesSevcik(n, A, D, cMolCm3, v) * 1e6,
    indiceInversao: Math.round(sim.indiceInversao / SALTO), lambda,
    perfis: { xUm, ox, red },
  };
}

// ---------- corrente capacitiva × faradaica após um degrau de potencial ----------
const CAP = dados.capacitiva;
export interface CorrentesDegrau { capacitiva: number; faradaica: number }
/**
 * Após um degrau ΔE: capacitiva i_c = (ΔE/R)·e^(−t/RC) (decai exponencialmente, p. 587); faradaica i_f = n·F·A·c·√(D/(π t)) (difusão, ∝ t^(−1/2)).
 * t em s; ΔE em V; R em Ω; C em F; A em cm²; D em cm²/s; c em mol/cm³. Devolve amperes.
 */
export function correntesAposDegrau(tS: number, deltaE: number, rOhm: number, cF: number, n: number, aCm2: number, dCm2s: number, cMolCm3: number): CorrentesDegrau {
  return {
    capacitiva: (deltaE / rOhm) * Math.exp(-tS / (rOhm * cF)),
    faradaica: n * FARADAY * aCm2 * cMolCm3 * Math.sqrt(dCm2s / (Math.PI * tS)),
  };
}
/** Corrente capacitiva de fundo na varredura linear: i_c = C_dl·A·v (A), presente em todo o traçado. */
export const correnteCapacitivaVarredura = (cdlUFcm2: number, aCm2: number, vVs: number): number => cdlUFcm2 * 1e-6 * aCm2 * vVs;

// ---------- redissolução anódica ----------
const RED = dados.redissolucao;
export interface PicoRedissolucao {
  nMolDepositado: number; massaNg: number; fracaoDepositada: number; cargaUC: number;
  /** altura do pico relativa à de 60 s de deposição na mesma concentração (∝ carga) */
  alturaRelativa: number;
}
export const pbParaMolL = (ppb: number, massaMolar: number): number => (ppb * 1e-6) / massaMolar;
/**
 * Redissolução anódica: deposição sob agitação reduz uma fração pequena do analito, n_dep = D·A·c·t/δ (fluxo estacionário, Inst5 p. 571–575 e 590);
 * o pico é proporcional à quantidade depositada (p. 590), logo cresce LINEARMENTE com t e com c. Padrão: Pb²⁺, n = 2, exemplo nosso de A, D, δ e volume.
 */
export function picoRedissolucaoAnodica(tempoDeposicaoS: number, cTracoPpb: number, massaMolar = 207.2, n = 2): PicoRedissolucao {
  const cMolCm3 = pbParaMolL(cTracoPpb, massaMolar) / 1000;
  const nDep = (RED.difusao_cm2_s * RED.area_cm2 * cMolCm3 * tempoDeposicaoS) / RED.delta_cm;
  const nTotal = (cMolCm3 * RED.volume_solucao_mL);
  return {
    nMolDepositado: nDep, massaNg: nDep * massaMolar * 1e9, fracaoDepositada: nDep / nTotal,
    cargaUC: n * FARADAY * nDep * 1e6,
    alturaRelativa: tempoDeposicaoS / RED.tempo_referencia_s,
  };
}

/** Perfil gaussiano do pico de redissolução (desenho): largura de ~70 mV (nossa), altura ∝ nMol depositado. */
export const picoGaussiano = (e: number, e0: number, altura: number, larguraV = 0.035): number => altura * Math.exp(-((e - e0) ** 2) / (2 * larguraV * larguraV));

/** Quantificação de Pb²⁺ por adição de um ponto (a mesma conta da Analítica, Ex. 8.8): ppb na amostra a partir das alturas de pico antes e depois do padrão. */
export const pbPorAdicao = (a1: number, a2: number, csPpb: number, vsMl: number, vuMl: number): number => adicaoUmPonto(a1, a2, csPpb, vsMl, vuMl);
