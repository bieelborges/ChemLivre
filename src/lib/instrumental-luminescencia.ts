// ============================================================
// instrumental-luminescencia.ts — modelo puro do M15 da Instrumental (fluorescência, fosforescência e quimiluminescência).
// Sem tela: os componentes de src/components/instrumental-luminescencia/ só LEEM daqui.
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 15 (Jablonski e processos p. 323–326; Φ, Eq. 15-1, p. 326; rigidez p. 328; O₂ p. 328–329;
// Eq. 15-2 a 15-7 p. 329–330; sensibilidade ∝ P₀, p. 331; quimiluminescência p. 337–339); Skoog-Fund8 Cap. 27 (Fig. 27.1 p. 838;
// filtro interno Seção 27B p. 841–842, Fig. 27.7 p. 842; Eq. 27.7 p. 842–843); Atkins-FQ8 Eq. 23.35 (Stern–Volmer), p. 849–850.
// Números: src/data/instrumental-luminescencia.json. Dedução NOSSA (o livro só descreve): a "janela central" do detector a 90°
// e o modelo bi-exponencial da quimiluminescência (reagente intermediário que se forma e se consome).
// ============================================================
import dados from '../data/instrumental-luminescencia.json';
import { regressaoLinearMQO } from './analitica-calibracao';
import { aleatorioComSemente } from './analitica-estatistica';
import { incertezaRelativa } from '../lab/modelos/instrumento';

export { fmt, cientifico } from './analitica-atividade';
export { escala, marcas } from '../components/analitica-calibracao/escala';
export { absorbancia } from '../lab/modelos/espectro';
export { regressaoLinearMQO, aleatorioComSemente, incertezaRelativa };
export { corDoComprimentoDeOnda } from '../lab/modelos/cor';

export const DADOS = dados;
const LN10 = Math.LN10;

// ---------- rendimento quântico (Eq. 15-1, p. 326) e supressão (Eq. 23.35 de Atkins, p. 849) ----------
/**
 * Φ_F = kf / (kf + kisc + kec + kci + kpd + kd + kq·[Q]). Notação do LIVRO: kisc é o cruzamento intersistemas (lá chamado ki),
 * kec a conversão externa, kci a interna; kq·[Q] é a supressão por um soluto (a parte de Atkins). kpd e kd (pré-dissociação,
 * dissociação) entram só se informados.
 */
export function rendimentoQuantico(kf: number, kisc: number, kec: number, kci: number, kq = 0, cQuencher = 0, kpd = 0, kd = 0): number {
  return kf / (kf + kisc + kec + kci + kpd + kd + kq * cQuencher);
}
/** Fração de moléculas excitadas que cruzam para o tripleto (kisc sobre a soma das taxas do singleto). */
export const rendimentoIntersistemas = (kf: number, kisc: number, kec: number, kci: number, kq = 0, cQ = 0): number =>
  kisc / (kf + kisc + kec + kci + kq * cQ);

/** Stern–Volmer (Atkins, Eq. 23.35, p. 849): F0/F = 1 + τ0·kQ·[Q] = 1 + Ksv·[Q]. */
export const constanteSternVolmer = (tau0S: number, kQ: number): number => tau0S * kQ;
export const razaoSternVolmer = (ksv: number, cQ: number): number => 1 + ksv * cQ;

/** Série F0/F com ruído relativo (semente fixa) e ajuste por mínimos quadrados (M2). A inclinação estima Ksv. */
export function serieSternVolmer(cQs: number[], ksv: number, ruidoRel: number, semente: number) {
  const al = aleatorioComSemente(semente);
  // ruído uniforme simétrico: simples e reprodutível; o ponto de c = 0 vale 1 por definição (F0/F0)
  const razoes = cQs.map((c) => (c === 0 ? 1 : razaoSternVolmer(ksv, c) * (1 + ruidoRel * (2 * al() - 1))));
  const ajuste = regressaoLinearMQO(cQs, razoes);
  return { cQs, razoes, ajuste };
}

// ---------- fluorescência × concentração (Eq. 15-4 a 15-7, p. 329–330) ----------
export interface IntensidadeFluorescencia { A: number; exata: number; linear: number; erroLinear: number }
/**
 * F_exata = K′·P0·Φ·(1 − 10^(−ε·b·c)) (Eq. 15-4; Φ vai dentro de K′);  F_linear = 2,303·K′·P0·Φ·ε·b·c (Eq. 15-6).
 * erroLinear = (linear − exata)/exata. Com kLinha = 1 as unidades são "K′ = 1".
 */
export function intensidadeFluorescenciaReal(p0: number, phi: number, epsExc: number, b: number, c: number, kLinha = 1): IntensidadeFluorescencia {
  const A = epsExc * b * c;
  const exata = kLinha * p0 * phi * (1 - 10 ** -A);
  const linear = kLinha * p0 * phi * LN10 * A;
  return { A, exata, linear, erroLinear: exata === 0 ? 0 : (linear - exata) / exata };
}
/** Erro relativo de usar a reta (só o 1º termo da série) em vez da Eq. 15-4: 2,303·A/(1 − 10^(−A)) − 1. */
export const erroDaAproximacaoLinear = (A: number): number => (A === 0 ? 0 : (LN10 * A) / (1 - 10 ** -A) - 1);
/** Maior A em que a reta erra no máximo `erro` (bisseção; o erro cresce com A). */
export function absorbanciaParaErroLinear(erro: number): number {
  let lo = 1e-9, hi = 5;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (erroDaAproximacaoLinear(m) < erro) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/**
 * Detector a 90° que enxerga só a fatia central da cubeta (dedução NOSSA; Fund8, Seção 27B, p. 841–842, só descreve o efeito):
 * o feixe chega à fatia depois de atravessar metade da cubeta (absorção primária, 10^(−ε_exc·b·c/2)) e a emissão sai por mais
 * metade (absorção secundária, 10^(−ε_em·b·c/2)). Para c → 0 coincide com a reta da Eq. 15-6.
 */
export function fluorescenciaJanela90(p0: number, phi: number, epsExc: number, epsEm: number, b: number, c: number): number {
  return p0 * phi * LN10 * epsExc * b * c * 10 ** (-((epsExc + epsEm) * b * c) / 2);
}
/** c onde a curva da janela central é máxima: derivada de c·10^(−k·c) nula → c* = 2/(2,303·(ε_exc + ε_em)·b). */
export const concentracaoDoMaximo = (epsExc: number, epsEm: number, b: number): number => 2 / (LN10 * (epsExc + epsEm) * b);
/** Outra concentração (do outro lado do máximo) que dá a MESMA leitura da janela central. Null se não existir. */
export function concentracaoGemea(epsExc: number, epsEm: number, b: number, c: number): number | null {
  const cm = concentracaoDoMaximo(epsExc, epsEm, b);
  const f = (x: number) => fluorescenciaJanela90(1, 1, epsExc, epsEm, b, x);
  const alvo = f(c);
  let lo: number, hi: number;
  if (c < cm) { lo = cm; hi = cm * 60; if (f(hi) > alvo) return null; } else { lo = 0; hi = cm; }
  const descendo = c < cm; // do lado direito f cai; do esquerdo sobe
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2;
    const acima = f(m) > alvo;
    if (descendo ? acima : !acima) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

// ---------- por que a fluorescência é mais sensível: F ∝ P0, A independe de P0 (Eq. 15-6; Fund8, Eq. 27.5 e 27.7) ----------
/** Absorbância medida: log(P0/P), a mesma para qualquer P0 (só a razão importa). */
export const absorbanciaDeUmaAmostra = (p0: number, A: number): number => Math.log10(p0 / (p0 * 10 ** -A));
/** F relativo (K′ = 1) de uma amostra de absorbância A com a fonte multiplicada por `ganho`. */
export const fluorescenciaComGanho = (ganho: number, A: number, phi: number): number => ganho * phi * (1 - 10 ** -A);
/** σc/c na absorção, a partir do ruído σT constante (Eq. 13-13, p. 282; k1 da p. 283). */
export const incertezaRelativaAbsorcao = (A: number, sT: number): number => incertezaRelativa(10 ** -A, sT);
/** σc/c na fluorescência com ruído de escuro FIXO (exemplo nosso, sem o ruído shot do próprio sinal): cai com o ganho. */
export const incertezaRelativaFluorescencia = (ganho: number, A: number, phi: number, ruidoEscuro: number): number =>
  ruidoEscuro / fluorescenciaComGanho(ganho, A, phi);

// ---------- cenário do diagrama de Jablonski (âncora) ----------
export type MoleculaId = 'bifenila' | 'fluoreno';
export interface Cenario { molecula: MoleculaId; atomoPesado: boolean; oxigenio: boolean; frio: boolean }
export interface TaxasDoCenario { kf: number; kisc: number; kec: number; kci: number; kqQ: number }
const M = dados.moleculas_modelo;
export function taxasDoCenario(c: Cenario): TaxasDoCenario {
  const m = M.itens.find((x) => x.id === c.molecula)!;
  return {
    kf: m.kf,
    kisc: m.kisc * (c.atomoPesado ? M.fator_atomo_pesado_kisc : 1),
    kec: m.kec * (c.frio ? M.fator_frio_kec : 1), // menos colisões a 77 K (Inst5, p. 325)
    kci: m.kci,
    kqQ: c.oxigenio && !c.frio ? M.kq_oxigenio_s : 0, // matriz rígida a 77 K: O₂ não difunde (nosso)
  };
}
export interface ResultadoDoCenario {
  taxas: TaxasDoCenario; total: number; phiF: number; phiISC: number; phiP: number; tauFNs: number; tauPS: number;
  fracoes: { fluorescencia: number; intersistemas: number; externa: number; interna: number; supressao: number };
}
export function resultadoDoCenario(c: Cenario): ResultadoDoCenario {
  const t = taxasDoCenario(c);
  const total = t.kf + t.kisc + t.kec + t.kci + t.kqQ;
  const T = M.tripleto;
  const knr = (c.frio ? T.knr_77K_s : T.knr_300K_s) + (c.oxigenio && !c.frio ? T.kq_oxigenio_300K_s : 0);
  const phiISC = t.kisc / total;
  return {
    taxas: t, total,
    phiF: rendimentoQuantico(t.kf, t.kisc, t.kec, t.kci, 1, t.kqQ),
    phiISC,
    phiP: phiISC * (T.kp_s / (T.kp_s + knr)), // Φ_P = Φ_ISC · kp/(kp + knr do tripleto)
    tauFNs: 1e9 / total,
    tauPS: 1 / (T.kp_s + knr),
    fracoes: { fluorescencia: t.kf / total, intersistemas: t.kisc / total, externa: t.kec / total, interna: t.kci / total, supressao: t.kqQ / total },
  };
}

// ---------- espectros em imagem especular (Inst5, p. 324 e 330; Fig. 15-5) ----------
const gauss = (x: number, mu: number, s: number) => Math.exp(-((x - mu) ** 2) / (2 * s * s));
const ESP = M.espectro;
const nuDeLambda = (nm: number) => 1e7 / nm;
/** Intensidades (0 a 1) em número de onda ν (cm⁻¹): excitação, emissão de fluorescência e emissão de fosforescência. */
export const excitacaoNu = (nu: number): number => ESP.pesos.reduce((s, w, i) => s + w * gauss(nu, ESP.nu00_cm1 + i * ESP.nu_vib_cm1, ESP.sigma_cm1), 0);
export const fluorescenciaNu = (nu: number): number => ESP.pesos.reduce((s, w, i) => s + w * gauss(nu, ESP.nu00_cm1 - ESP.stokes_cm1 - i * ESP.nu_vib_cm1, ESP.sigma_cm1), 0);
export const fosforescenciaNu = (nu: number): number =>
  ESP.pesos.reduce((s, w, i) => s + w * gauss(nu, ESP.nu00_cm1 - ESP.stokes_cm1 - ESP.gap_singleto_tripleto_cm1 - i * ESP.nu_vib_cm1, ESP.sigma_cm1), 0);
export const excitacaoLambda = (nm: number): number => excitacaoNu(nuDeLambda(nm));
export const fluorescenciaLambda = (nm: number): number => fluorescenciaNu(nuDeLambda(nm));
export const fosforescenciaLambda = (nm: number): number => fosforescenciaNu(nuDeLambda(nm));
/** λ do pico 0–0 de cada banda (nm). */
export const lambda00 = {
  excitacao: 1e7 / ESP.nu00_cm1,
  fluorescencia: 1e7 / (ESP.nu00_cm1 - ESP.stokes_cm1),
  fosforescencia: 1e7 / (ESP.nu00_cm1 - ESP.stokes_cm1 - ESP.gap_singleto_tripleto_cm1),
};
/** Deslocamento de Stokes entre os picos 0–0, em nm. */
export const deslocamentoDeStokesNm = (): number => lambda00.fluorescencia - lambda00.excitacao;

// ---------- quimiluminescência (Inst5, p. 338; Fig. 15-11) ----------
/**
 * I_QL = Φ_QL · dC/dt (fótons por segundo). Modelo bi-exponencial NOSSO: o reagente se mistura com constante m (1/tempo de mistura)
 * e se consome com k, de modo que a taxa total sobe até um máximo e decai, e a integral até t → ∞ vale exatamente Φ·C0.
 */
export function intensidadeQL(t: number, c0: number, phi: number, k: number, tMistS: number): number {
  const m = 1 / tMistS;
  return (phi * c0 * k * m * (Math.exp(-k * t) - Math.exp(-m * t))) / (m - k);
}
/** Fótons totais emitidos até T (integral analítica de intensidadeQL). */
export function fotonsIntegradosQL(T: number, c0: number, phi: number, k: number, tMistS: number): number {
  const m = 1 / tMistS;
  return (phi * c0 * (m * (1 - Math.exp(-k * T)) - k * (1 - Math.exp(-m * T)))) / (m - k);
}
export const instanteDoMaximoQL = (k: number, tMistS: number): number => { const m = 1 / tMistS; return Math.log(m / k) / (m - k); };
