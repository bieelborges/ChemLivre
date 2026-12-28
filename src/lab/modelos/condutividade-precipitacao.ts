// ============================================================
// condutividade-precipitacao.ts — modelo PURO da bancada "Reações em solução":
//  1) misturar duas soluções diluídas e comparar Q com Kps;
//  2) Ba(OH)2 + H2SO4: composição por balanço de carga (com Kps do BaSO4, Ka2 do H2SO4 e Kw) e a
//     condutividade como soma dos íons, κ = Σ λ·|z|·c (diluição infinita, sem coeficientes de atividade).
// Números em src/data/lab/precipitacao-condutividade.json.
// ============================================================
import d from '../../data/lab/precipitacao-condutividade.json';
import { fmt } from '../formato';

const L = d.literatura;
export const LAMBDA = L.condutividade_ionica.valores;
export const KPS = Object.fromEntries(L.kps.itens.map((k) => [k.id, k.valor])) as Record<string, number>;
const K2 = 10 ** -L.pKa2_acido_sulfurico.valor;
const KW = 1e-14;

// ---------------- parte 1: misturas ----------------
export type IdSolucao = 'agno3' | 'nacl' | 'bacl2' | 'na2so4' | 'kno3';
export interface IonEmSolucao { id: string; txt: string; z: number; n: number }
export interface Solucao { id: IdSolucao; formula: string; cation: IonEmSolucao; anion: IonEmSolucao }
export const SOLUCOES = d.solucoes.itens as Solucao[];
export const solucao = (id: IdSolucao) => SOLUCOES.find((s) => s.id === id)!;

export interface Mistura {
  /** íons na mistura, em mol/L antes de qualquer reação (volumes iguais: tudo cai à metade) */
  ions: { id: string; txt: string; z: number; n: number; c: number; reage: boolean }[];
  solido: { id: string; formula: string; equacao: string; Q: number; Kps: number } | null;
  /** maior Q/Kps entre os sais pouco solúveis que esses íons poderiam formar */
  candidato: { id: string; formula: string; Q: number; Kps: number } | null;
}
export function misturar(a: IdSolucao, b: IdSolucao): Mistura {
  const soma = new Map<string, { txt: string; z: number; n: number }>();
  for (const s of [solucao(a), solucao(b)]) for (const i of [s.cation, s.anion]) {
    const x = soma.get(i.id);
    soma.set(i.id, { txt: i.txt, z: i.z, n: (x?.n ?? 0) + i.n });
  }
  const c = (id: string) => ((soma.get(id)?.n ?? 0) * d.simulacao.c_tubos_mol_L) / 2;
  const possiveis = L.kps.itens
    .map((k) => ({ ...k, Q: c(k.cation) ** k.a * c(k.anion) ** k.b }))
    .filter((k) => k.Q > 0)
    .sort((x, y) => y.Q / y.valor - x.Q / x.valor);
  const m = possiveis[0];
  const cai = m && m.Q > m.valor;
  return {
    ions: [...soma].map(([id, i]) => ({ id, ...i, c: c(id), reage: !!cai && (id === m.cation || id === m.anion) })),
    solido: cai ? { id: m.id, formula: m.formula, equacao: m.equacao, Q: m.Q, Kps: m.valor } : null,
    candidato: m ? { id: m.id, formula: m.formula, Q: m.Q, Kps: m.valor } : null,
  };
}
/** a ordem não importa: AgNO3 + NaCl é o mesmo par que NaCl + AgNO3 */
export const chavePar = (a: IdSolucao, b: IdSolucao) => [a, b].sort().join('+');

// ---------------- parte 2: Ba(OH)2 + H2SO4 ----------------
export interface Bequer {
  /** mmol postos no béquer */
  baoh2: number; h2so4: number;
  /** mmol de KCl que a célula mal lavada trouxe do padrão */
  kcl?: number;
  /** volume, mL */
  V: number;
}
export type Ion = 'Ba' | 'OH' | 'H' | 'SO4' | 'HSO4' | 'K' | 'Cl';
export interface Composicao { c: Record<Ion, number>; solido_mmol: number }
const CARGA: Record<Ion, number> = { Ba: 2, OH: 1, H: 1, SO4: 2, HSO4: 1, K: 1, Cl: 1 };

/** Balanço de carga por bisseção no pH; em cada pH, o Ba²⁺ e o SO₄²⁻ obedecem ao Kps se houver sólido. */
export function composicao({ baoh2, h2so4, kcl = 0, V }: Bequer): Composicao {
  const B = baoh2 / V;
  const S = h2so4 / V;
  const k = kcl / V;
  const noPh = (pH: number) => {
    const h = 10 ** -pH;
    const m = 1 + h / K2; // sulfato total dissolvido = m·[SO4]
    let ba = B;
    let so4 = S / m;
    if (ba * so4 > KPS.baso4) {
      const dif = B - S; // Ba − m·SO4 dissolvidos: a precipitação tira um de cada
      const r = Math.sqrt(dif * dif + 4 * m * KPS.baso4);
      so4 = dif > 0 ? (2 * KPS.baso4) / (dif + r) : (r - dif) / (2 * m);
      ba = KPS.baso4 / so4;
    }
    return { Ba: ba, OH: KW / h, H: h, SO4: so4, HSO4: (so4 * h) / K2, K: k, Cl: k };
  };
  let lo = 0;
  let hi = 14;
  for (let i = 0; i < 60; i++) {
    const pH = (lo + hi) / 2;
    const c = noPh(pH);
    const q = 2 * c.Ba + c.H - 2 * c.SO4 - c.HSO4 - c.OH;
    if (q > 0) lo = pH; else hi = pH; // sobra carga positiva: há H⁺ demais, o pH é maior
  }
  const c = noPh((lo + hi) / 2);
  return { c, solido_mmol: Math.max(0, (B - c.Ba) * V) };
}
/** parcela de cada íon na condutividade, em mS/cm (λ em S cm² por mol de carga × mol/L = mS/cm) */
export const parcelas = (c: Composicao['c']) =>
  Object.fromEntries((Object.keys(CARGA) as Ion[]).map((i) => [i, LAMBDA[i] * CARGA[i] * c[i]])) as Record<Ion, number>;
export const condutividade = (b: Bequer) => (b.V > 0 ? Object.values(parcelas(composicao(b).c)).reduce((a, x) => a + x, 0) : 0);

/** a lâmpada em série com a célula: apagada abaixo do limiar, cheia na condutividade do começo */
export function brilhoLampada(k: number): number {
  const { lampada_apaga_mS_cm: min, lampada_cheia_mS_cm: max } = d.simulacao;
  return Math.min(1, Math.max(0, (k - min) / (max - min))) ** 0.6;
}
/** como o visor escreve: mS/cm ou, abaixo de 1, µS/cm */
export const textoCondutividade = (k: number | null) => (k === null ? '–,–– mS/cm' : k >= 1 ? `${fmt(k, 2)} mS/cm` : `${fmt(k * 1000, 0)} µS/cm`);

// ---------------- leitura da curva ----------------
export interface PontoK { v: number; k: number; /** κ corrigida da diluição */ kc: number }
export interface Reta { a: number; b: number } // kc = a + b·v
function ajustar(p: PontoK[]): Reta | null {
  const n = p.length;
  if (n < 3) return null;
  const mv = p.reduce((s, q) => s + q.v, 0) / n;
  const mk = p.reduce((s, q) => s + q.kc, 0) / n;
  const sxx = p.reduce((s, q) => s + (q.v - mv) ** 2, 0);
  if (sxx < 0.05) return null;
  const b = p.reduce((s, q) => s + (q.v - mv) * (q.kc - mk), 0) / sxx;
  return { a: mk - b * mv, b };
}
/** Retas de antes e de depois do ponto mais baixo, e onde elas se cruzam. */
export function duasRetas(pontos: PontoK[]): { antes: Reta; depois: Reta; v: number; k: number } | null {
  if (pontos.length < 6) return null;
  const min = pontos.reduce((m, p) => (p.kc < m.kc ? p : m));
  const { folga_minimo_mL: f, faixa_depois_mL: g } = d.simulacao;
  const antes = ajustar(pontos.filter((p) => p.v <= min.v - f));
  // a subida é um pouco curva (parte do sulfato vira HSO4⁻): só o começo dela serve para a reta
  const subida = pontos.filter((p) => p.v >= min.v + f);
  const depois = ajustar(subida.filter((p, i) => i < 3 || p.v <= min.v + g));
  if (!antes || !depois || depois.b - antes.b < 0.1) return null;
  const v = (antes.a - depois.a) / (depois.b - antes.b);
  return { antes, depois, v, k: antes.a + antes.b * v };
}
