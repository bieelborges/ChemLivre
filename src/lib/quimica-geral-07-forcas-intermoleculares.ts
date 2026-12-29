// Modelo puro do módulo 7 de Química Geral: forças entre moléculas, superfície, ebulição, aquecimento e tipos de sólido.
import dados from '../data/quimica-geral-07-forcas-intermoleculares.json';
export { dados };
export const K = (c: number) => c + 273.15;
/** Reta pelos dois membros vizinhos, prolongada um período para cima. */
export const previsto = (p: number[]) => 2 * p[1] - p[2];
const A = dados.agua_liquida;
function interp(xs: number[], ys: number[], x: number) {
  const i = Math.max(0, Math.min(xs.length - 2, xs.findIndex((v) => v > x) - 1 < 0 ? (x >= xs[xs.length - 1] ? xs.length - 2 : 0) : xs.findIndex((v) => v > x) - 1));
  return ys[i] + ((x - xs[i]) / (xs[i + 1] - xs[i])) * (ys[i + 1] - ys[i]);
}
/** Pressão de vapor da água (kPa): interpola ln p contra 1/T entre os pontos da tabela. */
export const pVapor = (t: number) => Math.exp(interp(A.t_C.map((x) => -1 / K(x)), A.p_kPa.map(Math.log), -1 / K(t)));
/** Temperatura de ebulição (°C) sob a pressão p (kPa). */
export const tEbulicao = (p: number) => -1 / interp(A.p_kPa.map(Math.log), A.t_C.map((x) => -1 / K(x)), Math.log(p)) - 273.15;
export const gama = (t: number) => interp(A.t_C, A.gama_mN_m, t);
/** Altura capilar (mm) para raio em mm, contato zero: h = 2γ/ρgr. */
export const alturaCapilar = (r: number, g = dados.superficie_25C.agua_mN_m, rho = dados.superficie_25C.densidade_agua_kg_m3) => ((2 * g * 1e-3) / (rho * 9.81 * r * 1e-3)) * 1e3;
/** Trechos do aquecimento de n mol de água, do gelo a T0 até o vapor a T1 (kJ). */
export function trechos(T0 = -20, T1 = 120, n = 1) {
  const a = dados.aquecimento, k = (c: number, d: number) => (n * c * d) / 1000;
  return [
    { id: 'gelo', q: k(a.cp_gelo, -T0), de: T0, ate: 0 }, { id: 'fusao', q: n * a.fusao_kJ, de: 0, ate: 0 }, { id: 'agua', q: k(a.cp_agua, 100), de: 0, ate: 100 },
    { id: 'ebulicao', q: n * a.vaporizacao_kJ, de: 100, ate: 100 }, { id: 'vapor', q: k(a.cp_vapor, T1 - 100), de: 100, ate: T1 }
  ];
}
/** Onde a amostra está depois de receber q kJ: trecho, fração dele e temperatura. */
export function estado(q: number, ts = trechos()) {
  let r = q;
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; if (r <= t.q || i === ts.length - 1) { const f = Math.min(1, r / t.q); return { i, id: t.id, f, T: t.de + f * (t.ate - t.de) }; } r -= t.q; }
  return { i: 0, id: 'gelo', f: 0, T: ts[0].de };
}
export type Solido = (typeof dados.solidos.itens)[number];
export const faseDe = (s: Solido, T: number) => (T < s.pf_C ? 'solido' : s.pe_C !== null && T >= s.pe_C ? 'gas' : 'liquido');
export const conduz = (s: Solido, T: number) => { const f = faseDe(s, T); return f === 'solido' ? s.conduz_solido : f === 'liquido' && s.conduz_liquido; };
