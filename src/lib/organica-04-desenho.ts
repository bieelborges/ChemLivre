// Dados do desenho da cena 1 de Orgânica 4: quantos grupos alquila o carbono α carrega em cada classe de substrato,
// o rótulo do reagente que ataca e o que o produto mostra. A decisão vem de preverMecanismoDominante (modelo da matriz).
import type { Mecanismo, Reagente, Substrato } from './organica-04-sn1-sn2-e1-e2';

/** Substituintes do carbono α (além do Br): 'H' ou 'R'. `beta`: algum R tem H β para eliminar. */
export const DESENHO_SUBSTRATO: Record<Substrato, { sub: ('H' | 'R')[]; beta: boolean; nome: string }> = {
  metila: { sub: ['H', 'H', 'H'], beta: false, nome: 'Metila' },
  '1ario': { sub: ['H', 'H', 'R'], beta: true, nome: 'Primário' },
  '2ario': { sub: ['H', 'R', 'R'], beta: true, nome: 'Secundário' },
  '3ario': { sub: ['R', 'R', 'R'], beta: true, nome: 'Terciário' },
  neopentila: { sub: ['H', 'H', 'R'], beta: false, nome: 'Neopentila' },
  'alilico-benzilico': { sub: ['H', 'R', 'R'], beta: true, nome: 'Alílico/benzílico' },
  'vinilico-arilico': { sub: ['H', 'R', 'R'], beta: false, nome: 'Vinílico/arílico' },
};

export const DESENHO_REAGENTE: Record<Reagente, { rotulo: string; nu: string; base: boolean }> = {
  'nu-forte-base-fraca': { rotulo: 'I⁻ / CN⁻', nu: 'Nu', base: false },
  'base-forte-pequena': { rotulo: 'HO⁻ / EtO⁻', nu: 'HO', base: true },
  'base-forte-impedida': { rotulo: 't-BuO⁻', nu: 't-BuO', base: true },
  'nu-fraco-protico': { rotulo: 'H₂O / ROH', nu: 'HO', base: false },
};

/** Para o desenho do produto: o que aparece e se há carbocátion no meio. */
export const PRODUTO: Record<Mecanismo | 'sem-reacao', { titulo: string; cation: boolean }> = {
  SN2: { titulo: 'Substituição com inversão', cation: false },
  SN1: { titulo: 'Substituição, mistura de configurações', cation: true },
  E2: { titulo: 'Eliminação: alceno', cation: false },
  E1: { titulo: 'Eliminação: alceno', cation: true },
  'sem-reacao': { titulo: 'Sem reação útil', cation: false },
};
