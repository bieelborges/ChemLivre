// ============================================================
// cinetica-enzimatica.ts — química pura da bancada da fosfatase alcalina (pNPP, 405 nm).
// Unidades: [S] e [I] em mmol/L; velocidade em µmol/L por minuto; tempo em segundos.
// A equação de Michaelis–Menten e o ajuste são os do módulo de enzimas (src/lib/bioquimica-03-…).
// ============================================================
import d from '../../data/lab/cinetica-enzimatica.json';
import { ajusteNaoLinearMM, velocidadeMichaelisMenten } from '../../lib/bioquimica-03-enzimas-michaelis-menten';
import { normal } from './instrumento';

const SIM = d.simulacao;
const L = d.literatura;
export const KM = L.km_pnpp.valor_mM;
export const KI = L.ki_fosfato.valor_mM;
export const VMAX = SIM.vmax_uM_min;
/** absorbância por µmol/L de p-nitrofenolato */
const EPS_uM = L.epsilon_405.valor_mM_cm / 1000;

export interface PontoA { t: number; a: number }
/** concentração na cubeta depois de completar 3,00 mL */
export const naCubeta = (estoque_mM: number, volume_uL: number) => (estoque_mM * volume_uL) / SIM.volume_total_uL;
export const FOSFATO = naCubeta(SIM.estoque_fosfato_mM, SIM.volume_fosfato_uL);
export const ALFA = 1 + FOSFATO / KI;

/** fração do p-nitrofenol na forma amarela (Henderson–Hasselbalch) */
export const fracaoAmarela = (pH: number) => 1 / (1 + 10 ** (L.pKa_p_nitrofenol.valor - pH));

/** O fosfato que se forma também compete: entra em [I] junto com o que foi pipetado. */
export function velocidade(s: number, i: number, atividade = 1) {
  return velocidadeMichaelisMenten(s, VMAX * atividade, KM, { conc: i, ki: KI }).v0;
}
/** produto (µmol/L) nos instantes pedidos, em ordem crescente (Runge–Kutta de 4ª ordem) */
export function produto(s0: number, i0: number, atividade: number, tempos: number[]): number[] {
  const f = (p: number) => velocidade(Math.max(0, s0 - p / 1000), i0 + p / 1000, atividade) / 60;
  let p = 0, t = 0;
  return tempos.map((alvo) => {
    const n = Math.max(1, Math.ceil((alvo - t) / 5));
    const h = (alvo - t) / n;
    for (let k = 0; k < n && h > 0; k++) {
      const k1 = f(p), k2 = f(p + (h * k1) / 2), k3 = f(p + (h * k2) / 2), k4 = f(p + h * k3);
      p += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    }
    t = alvo;
    return p;
  });
}
export const absorbancia = (produto_uM: number, pH = SIM.pH) => EPS_uM * SIM.caminho_cm * produto_uM * fracaoAmarela(pH);

/** traço lido pelo aparelho, com o ruído de transmitância */
export function traco(o: { s: number; i: number; atividade: number; pH: number; fim: number; passo: number }, aleatorio: () => number): PontoA[] {
  const tempos = Array.from({ length: Math.round(o.fim / o.passo) + 1 }, (_, k) => k * o.passo);
  return produto(o.s, o.i, o.atividade, tempos).map((p, k) => {
    const T = Math.min(1.02, Math.max(1e-3, 10 ** -absorbancia(p, o.pH) + SIM.sT * normal(aleatorio)));
    return { t: tempos[k], a: -Math.log10(T) };
  });
}
/** reta por mínimos quadrados nos pontos até `ate` segundos */
export function retaInicial(pontos: PontoA[], ate: number) {
  const q = pontos.filter((p) => p.t <= ate + 1e-9);
  const n = q.length;
  const mt = q.reduce((s, p) => s + p.t, 0) / n, ma = q.reduce((s, p) => s + p.a, 0) / n;
  const stt = q.reduce((s, p) => s + (p.t - mt) ** 2, 0), sta = q.reduce((s, p) => s + (p.t - mt) * (p.a - ma), 0), saa = q.reduce((s, p) => s + (p.a - ma) ** 2, 0);
  const b = stt ? sta / stt : 0;
  return { a: ma - b * mt, b, r2: saa ? (sta * sta) / (stt * saa) : 1 };
}
/** v₀ em µmol/L por minuto, a partir da inclinação em A/s */
export const v0DeInclinacao = (porSegundo: number) => (porSegundo * 60) / (EPS_uM * SIM.caminho_cm);

export interface Ajuste { vmax: number; km: number }
export const ajustar = (pontos: { s: number; v0: number }[]): Ajuste | null => {
  if (pontos.length < 4) return null;
  const { vmax, km } = ajusteNaoLinearMM(pontos);
  return { vmax, km };
};
/** onde as duas retas do duplo recíproco se encontram (x = 1/[S], y = 1/v₀) */
export function cruzamento(a: Ajuste, c: Ajuste) {
  const x = (1 / c.vmax - 1 / a.vmax) / (a.km / a.vmax - c.km / c.vmax);
  return { x, y: 1 / a.vmax + (a.km / a.vmax) * x };
}
/** quantas das n enzimas estão com substrato, com fosfato e livres */
export function ocupacao(s: number, i: number, n = SIM.n_enzimas_lupa) {
  const base = KM * (1 + i / KI) + s;
  const comS = Math.round((n * s) / base);
  const comI = Math.min(n - comS, Math.round((n * KM * (i / KI)) / base));
  return { comS, comI, livres: n - comS - comI };
}
/** cor do líquido, do incolor ao amarelo, pela luz de 405 nm que ele retém */
export function corAmarela(a: number): string {
  const k = 1 - 10 ** -Math.max(0, a);
  const m = (p: number, q: number) => Math.round(p + (q - p) * k).toString(16).padStart(2, '0');
  return `#${m(238, 246)}${m(244, 206)}${m(250, 24)}`;
}
