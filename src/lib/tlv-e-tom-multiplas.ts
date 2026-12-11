// ============================================================
// tlv-e-tom-multiplas.ts — ligações múltiplas na TLV: eteno (C₂H₄) e etino (C₂H₂). Modelo PURO do módulo 4.
//
// O Miessler NÃO desenha o eteno nem o etino na seção de híbridos; ele dá as REGRAS, e o modelo as aplica:
//   1. só as ligações σ decidem o híbrido; os p que sobram ficam para as ligações π (p. 160);
//   2. a hibridização trata as σ primeiro; depois se acrescentam as π com os orbitais que não hibridizaram (p. 162);
//   3. o número de orbitais nos híbridos costuma igualar o número estérico do VSEPR (p. 160);
//   4. uma ligação dupla é um orbital σ preenchido mais um π preenchido, e não tem o dobro da força da simples (p. 159).
// Dados de partida de cada molécula (com página): quantos H em cada C e a ordem da ligação C–C.
// Daí saem, por conta: híbrido de cada C, p que sobram, número de σ e de π. O teste confere a coerência
// (os p que sobram em cada C = π da ligação C–C), que é o controle plantado do modelo.
// ============================================================
import { hibrido, pQueSobram, type Hibrido } from './tom';

export type IdMolecula = 'C2H4' | 'C2H2';

export interface MoleculaMultipla {
  id: IdMolecula;
  formula: string;
  nome: string;
  hPorCarbono: number;
  ordemCC: number;
  geometria: string;
  fonte: string;
  revisao: 'ia';
}

export const REGRAS_FONTE =
  'Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., seção 5.4.7: p. 159 (dupla = σ + π), p. 160 (só σ decide o híbrido; p que sobram ficam para π), p. 162 (σ primeiro, depois π)';

export const MOLECULAS: MoleculaMultipla[] = [
  {
    id: 'C2H4',
    formula: 'C₂H₄',
    nome: 'eteno (etileno)',
    hPorCarbono: 2,
    ordemCC: 2,
    geometria: 'plana',
    fonte: 'Miessler, 5ª ed.: H₂C=CH₂, Tabela 8.1, p. 246; molécula plana, Exercício 3.16a, p. 71',
    revisao: 'ia',
  },
  {
    id: 'C2H2',
    formula: 'C₂H₂',
    nome: 'etino (acetileno)',
    hPorCarbono: 1,
    ordemCC: 3,
    geometria: 'linear',
    fonte: 'Miessler, 5ª ed.: molécula linear, p. 77 (e grupo D∞h, p. 88); ligação C–C tripla (p. 127 só compara a distância C–C do C₂²⁻ com a do acetileno)',
    revisao: 'ia',
  },
];

export function molecula(id: IdMolecula): MoleculaMultipla {
  const m = MOLECULAS.find((x) => x.id === id);
  if (!m) throw new Error(`Molécula "${id}" não está no modelo`);
  return m;
}

/** Quantos vizinhos σ cada carbono tem: os H dele e o outro C. */
export const vizinhosSigma = (m: MoleculaMultipla) => m.hPorCarbono + 1;

/** Híbrido de cada carbono: número de orbitais = vizinhos σ (sem pares isolados no C). 2 → sp, 3 → sp², 4 → sp³. */
export function hibridoDoCarbono(m: MoleculaMultipla): Hibrido {
  const n = vizinhosSigma(m);
  const id = ({ 2: 'sp', 3: 'sp2', 4: 'sp3' } as Record<number, string>)[n];
  if (!id) throw new Error(`Carbono com ${n} vizinhos σ não tem híbrido s/p`);
  return hibrido(id);
}

/** Contagem das ligações da molécula inteira. */
export function contagem(m: MoleculaMultipla) {
  const h = hibridoDoCarbono(m);
  const sigma = 2 * m.hPorCarbono + 1; // C–H de cada carbono + uma σ C–C
  const pi = m.ordemCC - 1; // o resto da ligação C–C é π
  return { hibrido: h, sigma, pi, pSobramPorCarbono: pQueSobram(h), coerente: pQueSobram(h) === pi };
}
