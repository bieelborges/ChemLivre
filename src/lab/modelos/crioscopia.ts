// ============================================================
// crioscopia.ts — abaixamento do ponto de congelamento: queda pela concentração, curva de resfriamento com sobrefusão
// e leitura da quebra por duas retas. Funções puras; números em src/data/lab/crioscopia.json. T em °C, t em s, massas em g.
// ============================================================
import d from '../../data/lab/crioscopia.json';
import { ajustarReta, naReta, type PontoT, type Reta } from './calorimetria';
import { normal } from './instrumento';

const S = d.simulacao, L = d.literatura;
export const KF = L.Kf_cicloexano.valor_K_kg_mol;
export const TF0 = L.cicloexano.PF_C;
const M1 = L.cicloexano.M_g_mol;
/** graus que o líquido esfria com o calor que congelaria 1 mol: ΔHfus/Cp */
const GRAUS_POR_FUSAO = (L.dHfus_cicloexano.valor_kJ_mol * 1000) / L.cp_cicloexano.valor_J_mol_K;

/** mol de soluto por kg de solvente */
export const molalidade = (mSoluto: number, M: number, mSolvente: number) => mSoluto / M / (mSolvente / 1000);
/** queda da solução diluída, ΔT = Kf·b (Atkins, Eq. 5.37): é a lei que o aluno usa */
export const quedaDiluida = (b: number) => KF * b;
/** queda da solução simulada, ΔT = K′·x (Eq. 5.36), com K′ = Kf/M do solvente: fica um pouco menor quando b cresce */
export const queda = (b: number) => (KF * b) / (1 + (b * M1) / 1000);
export const massaMolar = (mSoluto: number, dT: number, mSolvente: number) => (KF * mSoluto) / (dT * (mSolvente / 1000));

export interface Resfriamento { b: number; sobrefusao: number; desvio: number }
/**
 * Leitura do termômetro com o tubo no gelo. O balanço é de energia: o calor que sai esfria o líquido ou congela solvente.
 * Só o solvente vira sólido; com a fração `fs` congelada, o líquido que resta tem concentração b/(1 − fs).
 */
export function curva(r: Resfriamento, aleatorio: () => number): { pontos: PontoT[]; solido: number[]; congelou: number | null } {
  const Teq = (fs: number) => TF0 - queda(r.b / (1 - fs));
  /** fração congelada que equilibra a energia: T do líquido superesfriado = Teq(fs) − fs·ΔHfus/Cp */
  const equilibrio = (Tl: number) => {
    let a = 0, z = 0.98;
    for (let i = 0; i < 40; i++) { const m = (a + z) / 2; if (Teq(m) - m * GRAUS_POR_FUSAO > Tl) a = m; else z = m; }
    return (a + z) / 2;
  };
  const pontos: PontoT[] = [], solido: number[] = [];
  let Tl = S.T_inicio_C, T = Tl, fs = 0, congelou: number | null = null;
  for (let t = 0; t <= S.fim_s; t++) {
    if (t % S.passo_s === 0) { pontos.push({ t, T: T + r.desvio + S.ruido_C * normal(aleatorio) }); solido.push(fs); }
    Tl -= S.k_s * (T - S.T_banho_C);
    if (congelou === null && Tl <= TF0 - queda(r.b) - r.sobrefusao) congelou = t;
    if (congelou === null) { T = Tl; continue; }
    fs = equilibrio(Tl);
    T += (Teq(fs) - T) / Math.min(S.volta_s, 1 + t - congelou);
  }
  return { pontos, solido, congelou };
}

/** reta ajustada aos pontos em volta de `t` */
export const retaEm = (p: PontoT[], t: number): Reta => ajustarReta(p.filter((q) => Math.abs(q.t - t) <= S.janela_s));
/** cruzamento das duas retas; null quando elas são quase paralelas ou se cruzam fora do gráfico */
export function cruzamento(a: Reta, b: Reta): PontoT | null {
  const db = a.b - b.b;
  if (Math.abs(db) < 1e-3) return null;
  const t = (b.a - a.a) / db;
  return t < 0 || t > S.fim_s ? null : { t, T: naReta(b, t) };
}
