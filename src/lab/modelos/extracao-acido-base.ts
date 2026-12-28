// ============================================================
// extracao-acido-base.ts — modelo PURO da bancada de extração ácido-base.
// Um recipiente guarda uma fase aquosa e uma orgânica. O pH sai do balanço de cargas, e cada composto se reparte:
// a forma neutra entre as duas fases (constante de distribuição), o íon só na água, e o que passa da
// solubilidade vira sólido. Com isso, ordem errada, ácido fraco ou poucas porções dão produto impuro sozinhos.
// Quantidades em mmol, volumes em mL (mmol/mL = mol/L). Concentrações no lugar de atividades.
// Dados e fontes: src/data/lab/extracao-acido-base.json.
// ============================================================
import d from '../../data/lab/extracao-acido-base.json';

export type Composto = 'ab' | 'na' | 'nf'; // ácido benzoico, 4-nitroanilina, naftaleno
export type Solvente = 'acetato' | 'dcm';
export type Trio = Record<Composto, number>;
export const COMPOSTOS: Composto[] = ['ab', 'na', 'nf'];
export const DADOS = d.compostos;
export const M: Trio = { ab: DADOS.ab.M_g_mol, na: DADOS.na.M_g_mol, nf: DADOS.nf.M_g_mol };
export const SOLVENTES = d.solventes;
const S = d.simulacao;
const P: Trio = { ab: 10 ** DADOS.ab.logP, na: 10 ** DADOS.na.logP, nf: 10 ** DADOS.nf.logP };
/** solubilidade da forma neutra na água, mol/L (g por 100 g de água ≈ g por 100 mL) */
const S0: Trio = { ab: (DADOS.ab.solub_g_100g * 10) / M.ab, na: (DADOS.na.solub_g_100g * 10) / M.na, nf: (DADOS.nf.solub_g_100g * 10) / M.nf };
const K1 = 10 ** -d.carbonato.pKa1;
const K2 = 10 ** -d.carbonato.pKa2;
const CO2_SAT = d.carbonato.co2_saturado_mol_L;
const KW = 1e-14;

export interface Fase {
  Vaq: number; Vorg: number;
  /** íons que não reagem e carbonato total na água (mmol) */
  sodio: number; cloreto: number; carbonato: number;
  aq: Trio; org: Trio; solido: Trio;
}
const trio = (f: (c: Composto) => number): Trio => ({ ab: f('ab'), na: f('na'), nf: f('nf') });
export const zero = (): Trio => ({ ab: 0, na: 0, nf: 0 });
export const vazia = (): Fase => ({ Vaq: 0, Vorg: 0, sodio: 0, cloreto: 0, carbonato: 0, aq: zero(), org: zero(), solido: zero() });
export const total = (f: Fase): Trio => trio((c) => f.aq[c] + f.org[c] + f.solido[c]);

/** íon ÷ neutro na água (Henderson–Hasselbalch) */
export function razaoIon(c: Composto, h: number, pKaAmina = DADOS.na.pKa): number {
  if (c === 'ab') return 10 ** -DADOS.ab.pKa / h;
  if (c === 'na') return h / 10 ** -pKaAmina;
  return 0;
}
function repartir(c: Composto, T: number, h: number, Vaq: number, Vorg: number, fSolub: number) {
  const r = razaoIon(c, h);
  if (Vaq <= 0) return { neutro: 0, ion: 0, org: Vorg > 0 ? T : 0, solido: Vorg > 0 ? 0 : T };
  let cn = T / (Vaq * (1 + r) + P[c] * Vorg);
  // com fase orgânica presente nada cristaliza: ela dissolve o que sobra
  const satura = Vorg <= 0 && cn > S0[c] * fSolub;
  if (satura) cn = S0[c] * fSolub;
  const neutro = cn * Vaq;
  const ion = neutro * r;
  const org = cn * P[c] * Vorg;
  return { neutro, ion, org, solido: satura ? T - neutro - ion : 0 };
}
function carbonatoEm(h: number, cTot: number, Vaq: number) {
  const soma = 1 + K1 / h + (K1 * K2) / (h * h);
  const co2 = Math.min(cTot / Vaq / soma, CO2_SAT); // o que passa da saturação escapa como gás
  return { hco3: (co2 * K1 * Vaq) / h, co3: (co2 * K1 * K2 * Vaq) / (h * h), dissolvido: co2 * soma * Vaq };
}

export interface Equilibrio { fase: Fase; pH: number | null; gas_mmol: number }
/** Leva o recipiente ao equilíbrio. `gelo` baixa a solubilidade dos sólidos. */
export function equilibrar(f: Fase, gelo = false): Equilibrio {
  const T = total(f);
  const fs = gelo ? S.fator_solubilidade_gelo : 1;
  if (f.Vaq <= 0.01) return { fase: { ...f, org: f.Vorg > 0 ? T : zero(), aq: zero(), solido: f.Vorg > 0 ? zero() : T }, pH: null, gas_mmol: 0 };
  // balanço de cargas: cresce com h, então a bisseção em pH sempre acha a raiz
  const carga = (pH: number) => {
    const h = 10 ** -pH;
    const cb = carbonatoEm(h, f.carbonato, f.Vaq);
    return f.sodio + h * f.Vaq + repartir('na', T.na, h, f.Vaq, f.Vorg, fs).ion - f.cloreto - (KW / h) * f.Vaq - repartir('ab', T.ab, h, f.Vaq, f.Vorg, fs).ion - cb.hco3 - 2 * cb.co3;
  };
  let [a, b] = [-1.5, 15.5];
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (carga(m) > 0) a = m;
    else b = m;
  }
  const pH = (a + b) / 2;
  const h = 10 ** -pH;
  const r = Object.fromEntries(COMPOSTOS.map((c) => [c, repartir(c, T[c], h, f.Vaq, f.Vorg, fs)])) as Record<Composto, ReturnType<typeof repartir>>;
  const diss = carbonatoEm(h, f.carbonato, f.Vaq).dissolvido;
  return {
    pH,
    gas_mmol: Math.max(0, f.carbonato - diss),
    fase: { ...f, carbonato: Math.min(f.carbonato, diss), aq: trio((c) => r[c].neutro + r[c].ion), org: trio((c) => r[c].org), solido: trio((c) => r[c].solido) },
  };
}
/** Contato ruim entre as fases: só a fração `k` do caminho até o equilíbrio. */
export function misturarPouco(f: Fase, k: number): Fase {
  const e = equilibrar(f).fase;
  const m = (a: Trio, b: Trio) => trio((c) => a[c] + k * (b[c] - a[c]));
  return { ...f, aq: m(f.aq, e.aq), org: m(f.org, e.org), solido: m(f.solido, e.solido), carbonato: f.carbonato + k * (e.carbonato - f.carbonato) };
}

export const aquosaEmbaixo = (s: Solvente) => SOLVENTES[s].densidade_g_mL < 1;

/** Escoa `mL` pela torneira: sai primeiro a camada de baixo, depois a de cima. */
export function escoar(de: Fase, para: Fase, mL: number, s: Solvente): { de: Fase; para: Fase } {
  let [a, b] = [de, para];
  let falta = mL;
  for (const camada of aquosaEmbaixo(s) ? (['aq', 'org'] as const) : (['org', 'aq'] as const)) {
    const V = camada === 'aq' ? a.Vaq : a.Vorg;
    const sai = Math.min(V, falta);
    if (sai <= 0) continue;
    const k = V - sai < 1e-6 ? 1 : sai / V;
    falta -= sai;
    const [na, nb] = [{ ...a }, { ...b }];
    na[camada] = trio((c) => a[camada][c] * (1 - k));
    nb[camada] = trio((c) => b[camada][c] + a[camada][c] * k);
    if (camada === 'aq') {
      na.Vaq = a.Vaq * (1 - k); nb.Vaq = b.Vaq + a.Vaq * k;
      for (const i of ['sodio', 'cloreto', 'carbonato'] as const) { na[i] = a[i] * (1 - k); nb[i] = b[i] + a[i] * k; }
    } else { na.Vorg = a.Vorg * (1 - k); nb.Vorg = b.Vorg + a.Vorg * k; }
    [a, b] = [na, nb];
  }
  return { de: a, para: b };
}
export function juntar(a: Fase, b: Fase): Fase {
  const s = (x: Trio, y: Trio) => trio((c) => x[c] + y[c]);
  return { Vaq: a.Vaq + b.Vaq, Vorg: a.Vorg + b.Vorg, sodio: a.sodio + b.sodio, cloreto: a.cloreto + b.cloreto, carbonato: a.carbonato + b.carbonato, aq: s(a.aq, b.aq), org: s(a.org, b.org), solido: s(a.solido, b.solido) };
}
export function perder(f: Fase, k: number): Fase {
  const g = (t: Trio) => trio((c) => t[c] * (1 - k));
  return { Vaq: f.Vaq * (1 - k), Vorg: f.Vorg * (1 - k), sodio: f.sodio * (1 - k), cloreto: f.cloreto * (1 - k), carbonato: f.carbonato * (1 - k), aq: g(f.aq), org: g(f.org), solido: g(f.solido) };
}
export const bicarbonato = (mL: number): Fase => ({ ...vazia(), Vaq: mL, sodio: mL * CONC_BIC, carbonato: mL * CONC_BIC });
export const acido = (mL: number, conc: number): Fase => ({ ...vazia(), Vaq: mL, cloreto: mL * conc });
export const base = (mL: number, conc: number): Fase => ({ ...vazia(), Vaq: mL, sodio: mL * conc });
/** NaHCO3 a 5% (5 g em 100 mL), em mol/L */
export const CONC_BIC = (d.protocolo.bicarbonato_pct * 10) / d.carbonato.M_NaHCO3_g_mol;

/** mistura em massas iguais dos três → mmol de cada um */
export const misturaDe = (massa_g: number): Trio => trio((c) => ((massa_g / 3) * 1000) / M[c]);
export const massaDe = (t: Trio) => COMPOSTOS.reduce((s, c) => s + (t[c] * M[c]) / 1000, 0);
export function fracaoMolar(t: Trio): Trio {
  const n = COMPOSTOS.reduce((s, c) => s + t[c], 0);
  return trio((c) => (n > 0 ? t[c] / n : 0));
}
export const principal = (t: Trio): Composto => COMPOSTOS.reduce((m, c) => (t[c] > t[m] ? c : m), 'ab' as Composto);

/** Pressão que o CO2 preso acrescenta (atm), gás ideal a 25 °C no espaço livre do funil. */
export const pressaoCO2 = (gas_mmol: number, livre_mL: number) => (gas_mmol * 0.082057 * 298.15) / livre_mL;

/** Fração que resta na fase orgânica após n porções iguais de água, com distribuição D = Corg/Caq (Skoog, Eq. 30.3). */
export const restaNaOrganica = (D: number, Vorg: number, Vaq: number, n: number) => ((D * Vorg) / (D * Vorg + Vaq)) ** n;
/** D de uma amina com esse pKa, num ácido forte de concentração `conc` */
export const distribuicaoAmina = (pKa: number, conc: number) => P.na / (1 + razaoIon('na', conc, pKa));

const R = 8.314462618e-3; // kJ/(mol K)
/** Faixa de fusão (°C). Fim: linha liquidus ideal, 1/T = 1/Tf − R ln x/ΔHfus. Início: alargamento didático. */
export function pontoDeFusao(t: Trio, umido: boolean): { inicio: number; fim: number; puro: number } {
  const c = principal(t);
  const x = Math.max(0.5, fracaoMolar(t)[c] - (umido ? S.agua_sem_secante_fracao : 0));
  const Tf = DADOS[c].pf_C + 273.15;
  const fim = 1 / (1 / Tf - (R * Math.log(x)) / DADOS[c].dHfus_kJ_mol) - 273.15;
  const inicio = fim - S.faixa_pf_base_C - S.faixa_pf_C_por_pct * (1 - x) * 100;
  return { inicio: Math.round(inicio * 10) / 10, fim: Math.round(fim * 10) / 10, puro: DADOS[c].pf_C };
}
/** Intensidade do amarelo (0–1): só a 4-nitroanilina neutra tem cor; o íon anilínio quase não absorve no visível. */
export function amarelo(f: Fase, camada: 'aq' | 'org', pH: number | null): number {
  const V = camada === 'aq' ? f.Vaq : f.Vorg;
  if (V <= 0) return 0;
  const neutra = camada === 'org' ? f.org.na : f.aq.na / (1 + razaoIon('na', 10 ** -(pH ?? 7)));
  return 1 - Math.exp(-neutra / V / S.amarelo_mol_L);
}
