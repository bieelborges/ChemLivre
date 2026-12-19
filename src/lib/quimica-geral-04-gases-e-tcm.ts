// ============================================================
// quimica-geral-04-gases-e-tcm.ts — modelo puro do módulo 4 de Química Geral.
// Gás ideal, Dalton, Graham, teoria cinética e van der Waals (Russell, vol. 1, Cap. 4, p. 162–226; Atkins e de Paula, Tab. 1.6).
// Dados: src/data/quimica-geral-04-gases-e-tcm.json.
// ============================================================
import dados from '../data/quimica-geral-04-gases-e-tcm.json';
import atomica from '../data/estrutura-atomica.json';

export type Formula = Record<string, number>;
const MASSAS: Record<string, number> = Object.fromEntries(
  (atomica.elementos as { simbolo: string; massa_atomica: number | null }[])
    .filter((e) => e.massa_atomica != null)
    .map((e) => [e.simbolo, e.massa_atomica as number]),
);

export const R_J = dados.constantes.R_J_mol_K.valor;
export const ATM_PA = dados.constantes.atm_em_Pa.valor;
export const MMHG_POR_ATM = dados.constantes.mmHg_por_atm.valor;
export const ZERO_C = dados.constantes.zero_celsius_K.valor;
export const R_ATM = (R_J * 1000) / ATM_PA; // atm L mol⁻¹ K⁻¹ (1 J = 1 Pa·m³ = 1000 Pa·L)

export interface Gas { id: string; texto: string; formula: Formula; a_atm_dm6_mol2: number | null; b_1e2_dm3_mol: number | null }
export const GASES = dados.gases as unknown as Gas[];
export const gas = (id: string): Gas => {
  const g = GASES.find((x) => x.id === id);
  if (!g) throw new Error(`Gás desconhecido: ${id}`);
  return g;
};
export function massaMolar(f: Formula): number {
  return Object.entries(f).reduce((s, [el, n]) => {
    if (!(el in MASSAS)) throw new Error(`Elemento sem massa atômica: ${el}`);
    return s + MASSAS[el] * n;
  }, 0);
}

export const celsiusParaK = (c: number) => c + ZERO_C;
export const mmHgParaAtm = (p: number) => p / MMHG_POR_ATM;
export const kPaParaAtm = (p: number) => (p * 1000) / ATM_PA;

/** Resolve a variável que falta em pV = nRT (p em atm, V em L, n em mol, T em K). */
export function leiGasIdeal(p: { p_atm?: number; v_L?: number; n_mol?: number; t_K?: number }) {
  const chaves = ['p_atm', 'v_L', 'n_mol', 't_K'] as const;
  const faltam = chaves.filter((k) => p[k] == null);
  if (faltam.length !== 1) throw new Error('Informe exatamente três das quatro grandezas');
  for (const k of chaves) if (p[k] != null && !(p[k]! > 0)) throw new Error('Grandezas devem ser positivas (T em kelvin, acima de 0 K)');
  const v = { ...p } as Required<typeof p>;
  if (faltam[0] === 'p_atm') v.p_atm = (p.n_mol! * R_ATM * p.t_K!) / p.v_L!;
  if (faltam[0] === 'v_L') v.v_L = (p.n_mol! * R_ATM * p.t_K!) / p.p_atm!;
  if (faltam[0] === 'n_mol') v.n_mol = (p.p_atm! * p.v_L!) / (R_ATM * p.t_K!);
  if (faltam[0] === 't_K') v.t_K = (p.p_atm! * p.v_L!) / (p.n_mol! * R_ATM);
  return v;
}

/** M = dRT/p (d em g/L, p em atm, T em K). */
export function massaMolarPorDensidade(d_g_L: number, p_atm: number, t_K: number) {
  if (!(d_g_L > 0 && p_atm > 0 && t_K > 0)) throw new Error('Densidade, pressão e temperatura devem ser positivas');
  return (d_g_L * R_ATM * t_K) / p_atm;
}

export function volumeMolar(t_K: number, p_atm: number) { return leiGasIdeal({ p_atm, t_K, n_mol: 1 }).v_L; }

/** Lei de Dalton: frações molares e pressões parciais. */
export function pressaoParcialDalton(componentes: { id: string; mols: number }[], pTotal_atm: number) {
  const nTotal = componentes.reduce((s, c) => s + c.mols, 0);
  if (!(nTotal > 0) || !(pTotal_atm > 0)) throw new Error('Mols totais e pressão total devem ser positivos');
  const fracoesMolares: Record<string, number> = {};
  const pressoesParciais_atm: Record<string, number> = {};
  for (const c of componentes) {
    if (c.mols < 0) throw new Error('Mols negativos');
    fracoesMolares[c.id] = c.mols / nTotal;
    pressoesParciais_atm[c.id] = (c.mols / nTotal) * pTotal_atm;
  }
  return { fracoesMolares, pressoesParciais_atm };
}

/** Pressão de vapor da água (mmHg) em um dos pontos tabelados do CRC. */
export function pressaoVaporAgua_mmHg(t_C: number): number {
  const p = dados.pressao_vapor_agua.pontos_kPa.find((x) => x.t_C === t_C);
  if (!p) throw new Error(`Temperatura fora da tabela: ${t_C} °C`);
  return kPaParaAtm(p.p_kPa) * MMHG_POR_ATM;
}
export const TEMPERATURAS_TABELADAS = dados.pressao_vapor_agua.pontos_kPa.map((x) => x.t_C);

export function corrigirColetaSobreAgua(pTotal_mmHg: number, pVaporAgua_mmHg: number) {
  const pGasSeco_mmHg = pTotal_mmHg - pVaporAgua_mmHg;
  if (!(pGasSeco_mmHg > 0)) throw new Error('Pressão do gás seco não positiva: confira os dados');
  return pGasSeco_mmHg;
}

/** Graham: v_A / v_B = √(M_B / M_A). */
export function razaoEfusaoGraham(molarA_g_mol: number, molarB_g_mol: number) {
  if (!(molarA_g_mol > 0 && molarB_g_mol > 0)) throw new Error('Massas molares devem ser positivas');
  return Math.sqrt(molarB_g_mol / molarA_g_mol);
}

/** u_rms = √(3RT/M), com M em kg/mol; resultado em m/s. */
export function velocidadeRms(molar_kg_mol: number, t_K: number) {
  if (!(molar_kg_mol > 0 && t_K > 0)) throw new Error('Massa molar e temperatura (K) devem ser positivas');
  return Math.sqrt((3 * R_J * t_K) / molar_kg_mol);
}

/** Energia cinética translacional média por mol: (3/2)RT, em J/mol (não depende do gás). */
export const energiaCineticaMolar = (t_K: number) => 1.5 * R_J * t_K;

/** p = nRT/(V − nb) − a n²/V² (p em atm, V em L, a em atm L² mol⁻², b em L mol⁻¹). */
export function pressaoVanDerWaals(n_mol: number, v_L: number, t_K: number, a: number, b: number) {
  if (!(t_K > 0)) throw new Error('Temperatura deve ser maior que 0 K');
  if (!(n_mol > 0)) throw new Error('Quantidade de matéria deve ser positiva');
  if (!(v_L > n_mol * b)) throw new Error('Volume menor ou igual ao volume excluído nb: o modelo não vale');
  return (n_mol * R_ATM * t_K) / (v_L - n_mol * b) - (a * n_mol * n_mol) / (v_L * v_L);
}

export const fatorCompressibilidade = (p_atm: number, v_L: number, n_mol: number, t_K: number) => (p_atm * v_L) / (n_mol * R_ATM * t_K);

/** Z de 1 mol de um gás de van der Waals do banco, no volume dado. */
export function zDoGasReal(id: string, v_L: number, t_K: number) {
  const g = gas(id);
  if (g.a_atm_dm6_mol2 == null || g.b_1e2_dm3_mol == null) throw new Error(`a e b de ${id} sem fonte [PENDENTE_FONTE]`);
  const p = pressaoVanDerWaals(1, v_L, t_K, g.a_atm_dm6_mol2, g.b_1e2_dm3_mol / 100);
  return { p_real_atm: p, p_ideal_atm: R_ATM * t_K / v_L, z: fatorCompressibilidade(p, v_L, 1, t_K) };
}

/** Gay-Lussac: volumes de gases, a T e p constantes, na razão dos coeficientes. */
export function volumesGasosos(reacao: { reagentes: { id: string; coef: number }[]; produtos: { id: string; coef: number }[] }, base: { id: string; volume_L: number }) {
  const todos = [...reacao.reagentes, ...reacao.produtos];
  const ref = todos.find((x) => x.id === base.id);
  if (!ref) throw new Error(`Espécie fora da reação: ${base.id}`);
  if (!(base.volume_L > 0)) throw new Error('Volume deve ser positivo');
  const fator = base.volume_L / ref.coef;
  return Object.fromEntries(todos.map((x) => [x.id, x.coef * fator])) as Record<string, number>;
}

// ---------- câmara cinética (visual): relações adimensionais ----------
/** Velocidade típica relativa na câmara: ∝ √(T/M), normalizada pelo caso He a 300 K. */
export function velocidadeRelativa(M_g_mol: number, t_K: number) {
  return Math.sqrt(t_K / M_g_mol) / Math.sqrt(300 / massaMolar({ He: 1 }));
}
