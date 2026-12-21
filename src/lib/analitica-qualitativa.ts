// ============================================================
// analitica-qualitativa.ts — modelo puro do módulo 4 da Analítica (análise qualitativa: marcha dos sulfetos).
// Sem tela. Números: src/data/analitica-qualitativa.json (fonte e revisão em cada bloco).
// Química: [S²⁻] = K1·K2·[H2S] / [H⁺]² (Skoog, Eq. 11.42, p. 306); o sulfeto M precipita quando [M²⁺]·[S²⁻] > Kps.
// ============================================================
import dados from '../data/analitica-qualitativa.json';

export const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');

export interface Sulfeto { id: string; cation: string; ksp: number; grupo: 'II' | 'III'; cor: string }
export const SULFETOS: Sulfeto[] = dados.sulfetos.itens as Sulfeto[];
export const PH_GRUPO_II = dados.ph_de_grupo.grupo_II;
export const PH_GRUPO_III = dados.ph_de_grupo.grupo_III;

/** [S²⁻] livre (mol/L) em solução saturada de H2S a um dado pH. */
export function concentracaoSulfetoLivre(ph: number, cH2S: number = dados.sulfeto.c_h2s): number {
  const h = 10 ** -ph;
  return (dados.sulfeto.k1k2 * cH2S) / (h * h);
}

export interface ResultadoSulfeto {
  id: string;
  precipita: boolean;
  /** [M²⁺] que sobra em equilíbrio (mol/L), no máximo cM */
  restante: number;
  /** fração do cátion retirada da solução (0 a 1) */
  fracaoRetirada: number;
  /** retirada ≥ 99,9 %: separação quantitativa */
  quantitativo: boolean;
}

/** Quais sulfetos precipitam a um dado pH, com cada cátion em concentração inicial cM (mol/L). */
export function quaisSulfetosPrecipitam(ph: number, cM = 0.01, cH2S: number = dados.sulfeto.c_h2s): ResultadoSulfeto[] {
  const s = concentracaoSulfetoLivre(ph, cH2S);
  return SULFETOS.map((x) => {
    const eq = x.ksp / s;
    const precipita = cM * s > x.ksp;
    const restante = precipita ? eq : cM;
    const fracaoRetirada = 1 - restante / cM;
    return { id: x.id, precipita, restante, fracaoRetirada, quantitativo: fracaoRetirada >= dados.limite_precipitacao_quantitativa.fracao };
  });
}

/** Menor pH em que o sulfeto retira o cátion de forma quantitativa (varredura de 0,01 em 0,01 de 0 a 14). */
export function phMinimoQuantitativo(id: string, cM = 0.01): number | null {
  for (let i = 0; i <= 1400; i++) {
    const ph = i / 100;
    const r = quaisSulfetosPrecipitam(ph, cM).find((x) => x.id === id)!;
    if (r.quantitativo) return ph;
  }
  return null;
}
