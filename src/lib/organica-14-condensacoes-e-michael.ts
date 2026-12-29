// Modelo puro do módulo 14 de Orgânica: aldólica mista, fechamento de anel e localização da ligação formada.
import dados from '../data/organica-14-condensacoes-e-michael.json';
export { dados };
export type Carb = (typeof dados.mista.lista)[number];
/** Todos os pares (doador, receptor) entre duas carbonilas; `ok` diz se a condensação anda. */
export const grade = (a: Carb, b: Carb) => [a, b].flatMap((d) => [a, b].map((r) => ({ d: d.id, r: r.id, ok: d.doa && r.recebe })));
export const produtos = (a: Carb, b: Carb) => grade(a, b).filter((x) => x.ok).length;
/** Anel formado quando o carbono alfa `de` ataca a carbonila `ate` numa cadeia numerada. */
export const anel = (de: number, ate: number) => Math.abs(ate - de) + 1;
export const firme = (lados: number) => lados >= 5;
export type Alvo = { nome: string; c: ('' | '=O' | 'OH' | 'OEt' | 'H')[]; dupla?: number; et?: number; solda: number[]; tipo: string; dica: string };
/** `solda`: índices das ligações C–C (i liga i a i+1) que a reação formou. */
export const ALVOS: Alvo[] = [
  { nome: '3-hidroxibutanal', c: ['=O', '', 'OH', ''], solda: [1], tipo: 'aldólica', dica: 'OH e C=O separados por um carbono' },
  { nome: 'acetoacetato de etila', c: ['', '=O', '', '=O', 'OEt'], solda: [1], tipo: 'Claisen', dica: 'duas C=O separadas por um carbono, com éster' },
  { nome: '2-etil-2-hexenal', c: ['=O', '', '', '', '', ''], dupla: 1, et: 1, solda: [1], tipo: 'aldólica com perda de água', dica: 'dupla ao lado da C=O' },
  { nome: '2,6-heptanodiona', c: ['', '=O', '', '', '', '=O', ''], solda: [2, 3], tipo: 'Michael', dica: 'duas C=O separadas por três carbonos' },
];
