// ============================================================
// espectro-chama.ts — modelo puro da bancada Teste de chama e espectros de linhas.
// Sem Svelte nem Three.js. Números: src/data/lab/teste-de-chama.json.
// Física: E = h·c/λ; espectro de emissão = linhas atômicas estreitas + faixas moleculares (MOH/MCl);
// cor da chama calculada via funções de cor CIE 1931 (src/lab/modelos/cor.ts) e transmitância do vidro de cobalto.
// ============================================================
import dados from '../../data/lab/teste-de-chama.json';
import { funcoesDeCor, hex } from './cor';

export type IdElemento = 'li' | 'na' | 'k' | 'ca' | 'sr' | 'ba' | 'cu';
export type IdAmostra = IdElemento | 'vermelha-a' | 'vermelha-b' | 'mistura-na-k';

export interface LinhaAtomica { nm: number; intensidade: number; especie: string }
export interface FaixaMolecular { nm: number; largura: number; intensidade: number; especie: string }
export interface ElementoChama {
  id: IdElemento;
  simbolo: string;
  ion: string;
  sal: string;
  nome: string;
  grupo: number;
  cor_nome: string;
  cor_cobalto: string;
  tem_faixas: boolean;
  linhas: LinhaAtomica[];
  faixas: FaixaMolecular[];
  fonte: string;
}

export const ELEMENTOS: ElementoChama[] = dados.elementos.itens as ElementoChama[];
const POR_ID = new Map<IdElemento, ElementoChama>(ELEMENTOS.map((e) => [e.id, e]));

export function elemento(id: IdElemento): ElementoChama {
  return POR_ID.get(id)!;
}

/** Energia de um fóton de comprimento de onda lambdaNm (nm): retorna em joules (J), eV e kJ/mol. */
export function energiaFoton(lambdaNm: number): { joules: number; ev: number; kjMol: number } {
  const { h_J_s, c_m_s, e_C, na_mol } = dados.constantes;
  const joules = (h_J_s * c_m_s) / (lambdaNm * 1e-9);
  return { joules, ev: joules / e_C, kjMol: (joules * na_mol) / 1000 };
}

/**
 * Transmitância aproximada do vidro azul de cobalto (0 a 1) em função de λ (nm):
 * transmite bem no violeta/azul (380–480 nm) e no vermelho extremo (> 690 nm),
 * bloqueia quase totalmente a faixa amarela (550–620 nm, incluindo Na 589 nm).
 */
export function transmitanciaCobalto(lambdaNm: number): number {
  const azul = Math.exp(-0.5 * ((lambdaNm - 430) / 48) ** 2);
  const verdeFraco = 0.28 * Math.exp(-0.5 * ((lambdaNm - 515) / 28) ** 2);
  const vermExtremo = 0.72 / (1 + Math.exp(-(lambdaNm - 700) / 16));
  const bloqueioAmarelo = 1 - 0.992 * Math.exp(-0.5 * ((lambdaNm - 590) / 30) ** 2);
  return Math.max(0.005, Math.min(1, (azul + verdeFraco + vermExtremo) * bloqueioAmarelo));
}

export interface EntradaEspectro {
  elementos: { id: IdElemento; peso: number }[];
  cobalto?: boolean;
  ar?: number; // 0 = chama amarela luminosa, 1 = chama azul não luminosa
  alcaSuja?: boolean;
}

/** Intensidade relativa de emissão (0 a ~100+) no comprimento de onda lambdaNm (nm). */
export function intensidadeEm(lambdaNm: number, entrada: EntradaEspectro): number {
  let soma = 0;
  const lista = [...entrada.elementos];
  if (entrada.alcaSuja) lista.push({ id: 'na', peso: dados.simulacao.fator_contaminacao_na });

  for (const { id, peso } of lista) {
    const el = elemento(id);
    for (const l of el.linhas) {
      const d = (lambdaNm - l.nm) / 2.2;
      soma += peso * l.intensidade * Math.exp(-0.5 * d * d);
    }
    for (const f of el.faixas) {
      const d = (lambdaNm - f.nm) / f.largura;
      soma += peso * f.intensidade * 0.65 * Math.exp(-0.5 * d * d);
    }
  }

  // Chama amarela luminosa (ar fechado): fundo contínuo térmico de fuligem incandescente.
  const ar = entrada.ar ?? 1;
  if (ar < dados.simulacao.ar_minimo_azul) {
    const fuligem = (1 - ar / dados.simulacao.ar_minimo_azul) * 95;
    const continuo = Math.exp(-0.5 * ((lambdaNm - 605) / 75) ** 2);
    soma += fuligem * continuo;
  }

  if (entrada.cobalto) soma *= transmitanciaCobalto(lambdaNm);
  return soma;
}

/** Curva espectral de 380 a 780 nm (passo 2 nm) para desenhar no espectroscópio. */
export function curvaEspectro(entrada: EntradaEspectro): { nm: number; intensidade: number }[] {
  const out: { nm: number; intensidade: number }[] = [];
  for (let nm = 380; nm <= 780; nm += 2) {
    out.push({ nm, intensidade: intensidadeEm(nm, entrada) });
  }
  return out;
}

/** Converte XYZ em sRGB (0–255) com dessaturação mínima e normalização pelo maior canal. */
function xyzParaHex(X: number, Y: number, Z: number): string {
  const rgb = [
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.204 * Y + 1.057 * Z,
  ];
  const menor = Math.min(...rgb);
  const des = rgb.map((v) => v - Math.min(0, menor));
  const maior = Math.max(...des);
  if (maior <= 1e-9) return '#2b6cb0'; // chama azul basal
  const gama = (c: number) => {
    const v = Math.min(1, Math.max(0, c));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  };
  return hex(des.map((v) => Math.round(255 * gama(v / maior))) as [number, number, number]);
}

/** Cor hexadecimal da chama calculada a partir do espectro (linhas + faixas + filtro de cobalto). */
export function corDaChama(entrada: EntradaEspectro): string {
  if (entrada.elementos.length === 0 && !entrada.alcaSuja) {
    const ar = entrada.ar ?? 1;
    if (ar >= dados.simulacao.ar_minimo_azul) return entrada.cobalto ? '#1e3a8a' : '#3b82f6';
    return '#f59e0b';
  }
  let X = 0;
  let Y = 0;
  let Z = 0;
  for (let nm = 380; nm <= 780; nm += 2) {
    const I = intensidadeEm(nm, entrada);
    if (I <= 1e-4) continue;
    const [x, y, z] = funcoesDeCor(nm);
    X += I * x;
    Y += I * y;
    Z += I * z;
  }
  return xyzParaHex(X, Y, Z);
}

/** Resolve o conjunto de elementos e pesos de uma amostra (incluindo desafios). */
export function composicaoAmostra(amostra: IdAmostra): { id: IdElemento; peso: number }[] {
  if (amostra === 'vermelha-a') return [{ id: 'li', peso: 1 }];
  if (amostra === 'vermelha-b') return [{ id: 'sr', peso: 1 }];
  if (amostra === 'mistura-na-k') {
    return [
      { id: 'na', peso: dados.simulacao.peso_na_mistura },
      { id: 'k', peso: dados.simulacao.peso_k_mistura },
    ];
  }
  return [{ id: amostra, peso: 1 }];
}
