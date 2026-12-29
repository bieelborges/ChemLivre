// Modelo puro do módulo 8 de Bioquímica: glicólise, gliconeogênese e parte não oxidativa da via das pentoses.
import dados from '../data/bioquimica-08-glicolise-e-pentoses.json';
export { dados };
export const passos = dados.passos.itens;
/** Saldo de ATP depois de k passos (0 a 10), por glicose. */
export const saldo = (k: number) => passos.slice(0, k).reduce((s, p) => s + p.atp, 0);
export const nadh = (k: number) => passos.slice(0, k).reduce((s, p) => s + p.nadh, 0);
/** Altura (kJ/mol) da paisagem real depois de k passos. */
export const altura = (k: number) => passos.slice(0, k).reduce((s, p) => s + p.dG, 0);
/** Corte retroaldólico: com C=O no carbono c (1 a 5), quebra a ligação entre c+1 e c+2. Devolve o tamanho dos pedaços. */
export const corte = (c: number): [number, number] => [c + 1, 5 - c];
export const cortaEm = (c: number, lig: number) => lig === c + 1;
/** Custo da gliconeogênese em ligações fosfato: desvio do piruvato mais o passo 7 ao contrário. */
export const custoVolta = () => dados.desvios.itens.reduce((s, d) => s + d.custo, 0) + 2;
export interface Acucar { n: number; ceto: boolean }
/** Transcetolase leva 2 carbonos e transaldolase leva 3, sempre de uma cetose para uma aldose. */
export function transfere(l: Acucar[], de: number, para: number, k: 2 | 3): { ok: boolean; motivo?: string; l: Acucar[] } {
  const a = l[de], b = l[para];
  if (de === para) return { ok: false, motivo: 'mesmo', l };
  if (!a.ceto) return { ok: false, motivo: 'doador', l };
  if (b.ceto) return { ok: false, motivo: 'aceptor', l };
  if (a.n - k < 3) return { ok: false, motivo: 'curto', l };
  if (b.n + k > 7) return { ok: false, motivo: 'longo', l };
  return { ok: true, l: l.map((x, i) => (i === de ? { n: x.n - k, ceto: false } : i === para ? { n: x.n + k, ceto: true } : x)) };
}
/** Fração da velocidade máxima (0 a 1) com f = 0 (sem F2,6BP) a 1 (com); Km interpolado em escala logarítmica. */
const km = (a: number, b: number, f: number) => Math.exp(Math.log(a) * (1 - f) + Math.log(b) * f);
export const pfk = (f: number) => { const d = dados.f26bp; return d.F6P_mM / (d.F6P_mM + km(d.pfk_Km_mM.sem, d.pfk_Km_mM.com, f)); };
export const fbpase = (f: number) => { const d = dados.f26bp; return d.FBP_uM / (d.FBP_uM + km(d.fbp_Km_uM.sem, d.fbp_Km_uM.com, f)); };
