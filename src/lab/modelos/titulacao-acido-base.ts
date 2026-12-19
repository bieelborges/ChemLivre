// Modelo puro da bancada A-2: NaOH padronizado com KHP e H₃PO₄ titulado com o NaOH.
// A química de equilíbrio vem de src/lib/analitica-volumetria-acido-base.ts (testada); aqui só entram o
// efeito do CO₂ no titulante, as cores da titulação visual e as derivadas da curva potenciométrica.
import { alfasEmPh, fracaoBasica, indicador, sistemaDeFamilia, volumeEmPh, type Sistema } from '../../lib/analitica-volumetria-acido-base';
import { INCOLOR, ROSA, misturarCor } from './titulacao-visual';

export const SISTEMA_KHP: Sistema = sistemaDeFamilia('biftalato', { naPorAnalito: 1 }); // K⁺ espectador; começa em HP⁻
export const SISTEMA_H3PO4: Sistema = sistemaDeFamilia('fosforico');
export const KAS_H3PO4 = SISTEMA_H3PO4.familia!.kas;
export const BCG = indicador('verde-de-bromocresol');
export const FENOLFTALEINA = indicador('fenolftaleina');

/** Fator (≥ 1) pelo qual o volume cresce quando o titulante tem fração f dos OH⁻ virada em CO₃²⁻:
 *  acima de pH ≈ 7,2 o carbonato só doa 1 H⁺ (até HCO₃⁻); abaixo, doa os 2. Transição suave (logística). */
export function fatorCarbonato(f: number, pH: number): number {
  const w = 1 / (1 + Math.exp(-(pH - 7.2) * 4));
  return 1 + w * (1 / (1 - f / 2) - 1);
}
/** Volume de NaOH (mL) para atingir um pH, com titulante carbonatado (f = 0 é NaOH puro). */
export const volumeNoPh = (s: Sistema, cAn: number, v0: number, ct: number, pH: number, f = 0) =>
  volumeEmPh(s, cAn, v0, ct, pH) * (f > 0 ? fatorCarbonato(f, pH) : 1);
/** pH no volume v (mL), por bisseção (V(pH) é crescente). */
export function phNoVolume(s: Sistema, cAn: number, v0: number, ct: number, v: number, f = 0): number {
  let lo = -1;
  let hi = 15;
  for (let i = 0; i < 70; i++) {
    const mid = (lo + hi) / 2;
    if (volumeNoPh(s, cAn, v0, ct, mid, f) < v) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** c = m / (M · V) para o NaOH padronizado com KHP (1:1). m em g, V em mL, M em g/mol. */
export const concentracaoNaOH = (m_g: number, V_mL: number, M = 204.2) => (m_g / M) / (V_mL / 1000);
export const massaKhpParaVolume = (V_mL: number, c: number, M = 204.2) => (V_mL / 1000) * c * M;
export function mediaDesvio(xs: number[]) {
  const n = xs.length;
  const media = xs.reduce((s, x) => s + x, 0) / n;
  const dp = n > 1 ? Math.sqrt(xs.reduce((s, x) => s + (x - media) ** 2, 0) / (n - 1)) : 0;
  return { media, dp, rsd: media ? (dp / media) * 100 : 0 };
}

/** Frações H₃PO₄, H₂PO₄⁻, HPO₄²⁻, PO₄³⁻ em um pH. */
export const fracoesH3PO4 = (pH: number) => alfasEmPh(KAS_H3PO4, pH);

/** Cor do líquido: incolor; verde de bromocresol (amarelo→azul); com fenolftaleína, o rosa se soma ao azul. */
export function corDaTitulacao(pH: number, bcg: boolean, pp: boolean): { hex: string; opacidade: number; rotulo: string } {
  const fbPP = pp ? fracaoBasica(FENOLFTALEINA, pH) : 0;
  if (!bcg && !pp) return { hex: INCOLOR, opacidade: 0.4, rotulo: 'incolor' };
  if (!bcg) return { hex: misturarCor(INCOLOR, ROSA, fbPP), opacidade: 0.4 + 0.4 * fbPP, rotulo: fbPP > 0.25 ? 'rosa' : 'incolor' };
  const fb = fracaoBasica(BCG, pH);
  const base = misturarCor(BCG.cor_acida.hex as string, BCG.cor_basica.hex as string, fb);
  const hex = pp ? misturarCor(base, ROSA, fbPP) : base;
  const rotulo = fbPP > 0.25 ? 'rosa' : fb < 0.15 ? 'amarelo' : fb > 0.85 ? 'azul' : 'verde';
  return { hex, opacidade: 0.55, rotulo };
}
/** O fim da cor: o rosa da fenolftaleína aparece (≈ 25% da forma básica); o verde-azulado do bromocresol é a janela do V₁. */
export const rosaVisivel = (pH: number) => fracaoBasica(FENOLFTALEINA, pH) >= 0.25;
export const emJanelaDoBCG = (pH: number) => fracaoBasica(BCG, pH) >= 0.3 && fracaoBasica(BCG, pH) <= 0.9;

export interface PontoPH { v: number; pH: number }
export interface PontoDerivada { v: number; d1: number; d2: number | null }
/** 1ª derivada (no ponto médio de cada intervalo) e 2ª derivada (diferença entre derivadas vizinhas). */
export function derivadas(pontos: PontoPH[]): PontoDerivada[] {
  const p = [...pontos].sort((a, b) => a.v - b.v).filter((x, i, a) => i === 0 || x.v - a[i - 1].v > 1e-6);
  const d1 = p.slice(1).map((x, i) => ({ v: (x.v + p[i].v) / 2, d: (x.pH - p[i].pH) / (x.v - p[i].v) }));
  return d1.map((x, i) => ({ v: x.v, d1: x.d, d2: i === 0 ? null : (x.d - d1[i - 1].d) / (x.v - d1[i - 1].v) }));
}
/** Os dois pontos de equivalência: vértice da parábola em volta dos dois maiores picos locais de dpH/dV. */
export function equivalenciasPotenciometricas(pontos: PontoPH[]): { v1: number | null; v2: number | null } {
  const d = derivadas(pontos);
  const picos: { v: number; d1: number }[] = [];
  for (let i = 1; i < d.length - 1; i++) {
    if (d[i].d1 > d[i - 1].d1 && d[i].d1 >= d[i + 1].d1 && d[i].d1 > 0.6) {
      // vértice da parábola por 3 pontos
      const [a, b, c] = [d[i - 1], d[i], d[i + 1]];
      const den = (a.v - b.v) * (a.v - c.v) * (b.v - c.v);
      const A = (c.v * (b.d1 - a.d1) + b.v * (a.d1 - c.d1) + a.v * (c.d1 - b.d1)) / den;
      const B = (c.v * c.v * (a.d1 - b.d1) + b.v * b.v * (c.d1 - a.d1) + a.v * a.v * (b.d1 - c.d1)) / den;
      const vv = A !== 0 ? -B / (2 * A) : b.v;
      picos.push({ v: Math.abs(vv - b.v) < (c.v - a.v) ? vv : b.v, d1: b.d1 });
    }
  }
  if (picos.length === 0) return { v1: null, v2: null };
  const ordem = picos.sort((a, b) => a.v - b.v);
  const v1 = ordem[0].v;
  // o 2º pico real fica perto de 2·V₁; escolhe o maior pico acima de 1,4·V₁
  const cand = ordem.filter((x) => x.v > 1.4 * v1).sort((a, b) => b.d1 - a.d1)[0];
  return { v1, v2: cand ? cand.v : null };
}
