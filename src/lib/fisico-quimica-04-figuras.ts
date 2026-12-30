// Contas das figuras do módulo 4 de Físico-Química (sem desenho): prensa, mapa p–T, volumes molares, líquido espremido, tubo de benzeno e as duas ordens de transição.
import {
  R, SUBSTANCIAS as S, clausiusClapeyronPressao, efeitoPoynting, faseEm, pontoCritico, pontoTriplo, sequenciaDeFases, temperaturaFusao, variacaoMuPressao,
  type ChaveSubstancia, type Fase, type PontoTp,
} from './fisico-quimica-04-potencial-quimico-e-fases';

export const BAR = 1e5;
/** Temperatura de fusão (K) sob p bar: reta com a inclinação do início da curva (água −7,5 K e CO₂ +20 K por 1000 bar). */
export const fusaoSob = (c: ChaveSubstancia, bar: number) => temperaturaFusao(c, bar * BAR);
/** μ(líquido) − μ(sólido), em J/mol: −ΔfusS (T − Tfus). Positivo: o sólido é o de menor μ. */
export function vantagemDoSolido(c: ChaveSubstancia, T: number, bar: number): number {
  const tf = fusaoSob(c, bar);
  return (S[c].dH_fus_J_mol / pontoTriplo(c).T) * (tf - T);
}

/** Quanto um fluido enche o recipiente, de 0 a 1. Só ilustrativo, mas contínuo em volta do ponto crítico (0,5 dos dois lados). */
export function enchimento(c: ChaveSubstancia, T: number, p: number): number {
  const f = faseEm(c, T, p), k = pontoCritico(c), t = pontoTriplo(c);
  if (f === 'solido') return 1;
  if (f === 'liquido') return 1 - 0.5 * Math.min(1, Math.max(0, (T - t.T) / (k.T - t.T))) ** 4;
  if (f === 'gas') return 0.1 + 0.4 * Math.min(1, p / k.p);
  return 0.5 + 0.4 * Math.min(1, Math.log10(p / k.p));
}
/** Fases atravessadas entre dois pontos do mapa, em linha reta no desenho (T linear, p em escala log). */
export function fasesNoTrecho(c: ChaveSubstancia, a: PontoTp, b: PontoTp, n = 60): Fase[] {
  return sequenciaDeFases(c, Array.from({ length: n + 1 }, (_, i) => ({ T: a.T + ((b.T - a.T) * i) / n, p: a.p * (b.p / a.p) ** (i / n) })));
}
/** Troca com fronteira (menisco, bolhas ou cristais): as que envolvem o fluido supercrítico não têm. */
export const temFronteira = (a: Fase, b: Fase) => a !== b && a !== 'supercritico' && b !== 'supercritico';

/** V_m em cm³/mol. */
export const volumeMolar = (c: ChaveSubstancia, fase: 'solido' | 'liquido') => (S[c].M_kg_mol / S[c][fase === 'solido' ? 'rho_solido_kg_m3' : 'rho_liquido_kg_m3']) * 1e6;
export const subidaMu = (c: ChaveSubstancia, fase: 'solido' | 'liquido', bar: number) => variacaoMuPressao(S[c].M_kg_mol, S[c][fase === 'solido' ? 'rho_solido_kg_m3' : 'rho_liquido_kg_m3'], bar * BAR);
/** Fração do sólido que fica dentro do próprio líquido (Arquimedes); 1 = afunda. */
export const submerso = (c: ChaveSubstancia) => Math.min(1, S[c].rho_solido_kg_m3 / S[c].rho_liquido_kg_m3);

/** p/p* do líquido espremido por `bar` a 25 °C. */
export const razaoEspremido = (q: 'agua' | 'benzeno', bar: number) => efeitoPoynting(1, S[q].M_kg_mol / S[q].rho_liquido_kg_m3, bar * BAR, 298.15);

const B = S.benzeno;
export const TF_BENZENO = B.Tf_K;
/** Pressão de vapor do benzeno (Pa): líquido acima de 278,6 K; abaixo, sólido, com ΔsubH = ΔfusH + ΔvapH a partir do mesmo ponto. */
export function vaporBenzeno(T: number): number {
  const liq = (x: number) => clausiusClapeyronPressao(101325, B.Tb_K, B.dH_vap_J_mol, x);
  return T >= TF_BENZENO ? liq(T) : clausiusClapeyronPressao(liq(TF_BENZENO), TF_BENZENO, B.dH_fus_J_mol + B.dH_vap_J_mol, T);
}
/** ΔH (kJ/mol) que uma reta de ln p × 1/T com essa inclinação (em K) representa. */
export const entalpiaDaReta = (inclinacao: number) => (-inclinacao * R) / 1000;

/** Duas amostras que recebem o mesmo calor q (0 a 1). Esquemático: T em unidades de T da transição. */
export const Q1 = 0.3, Q2 = 0.7, T0 = 0.7;
const K1 = (1 - T0) / Q1;
/** 1ª ordem: T para enquanto o calor latente entra. `f` = fração transformada. */
export function primeiraOrdem(q: number) {
  if (q <= Q1) return { T: T0 + K1 * q, f: 0 };
  if (q < Q2) return { T: 1, f: (q - Q1) / (Q2 - Q1) };
  return { T: 1 + K1 * (q - Q2), f: 1 };
}
/** 2ª ordem: T nunca para; só muda de ritmo, porque Cp cai de 1,6 para 1 no ponto de transição. */
export const CP2 = 1.6, QC = 0.6;
const K2 = (1 - T0) / QC;
export const segundaOrdem = (q: number) => ({ T: q <= QC ? T0 + K2 * q : 1 + K2 * CP2 * (q - QC), f: Math.min(1, q / QC) });
/** Entropia ganha (∫ dq/T), nas unidades de q. */
export function entropia(modelo: (q: number) => { T: number }, q: number, n = 80): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += q / n / modelo(((i + 0.5) * q) / n).T;
  return s;
}
