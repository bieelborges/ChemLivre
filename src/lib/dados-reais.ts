// dados-reais.ts — quais experimentos recebem dados medidos por estudantes e como cada envio vira um resultado comparável.
// Só massas: o rendimento é calculado aqui, igual para todos, a partir das massas molares já citadas nos dados das bancadas.
import aas from '../data/lab/sintese-aas-bancada.json';
import fischer from '../data/lab/acetato-de-isoamila.json';
import aldolica from '../data/lab/aldolica-cruzada.json';
import coAcac from '../data/lab/co-acac3-bancada.json';

export interface Campo {
  id: string;
  rotulo: string;
  /** Maior massa aceita, em g: pega vírgula esquecida e mg no lugar de g. */
  max: number;
}
export interface ExperimentoReal {
  slug: string; // o mesmo da bancada
  nome: string;
  resultado: string; // nome do que é comparado
  partida: Campo;
  produto: Campo;
  /** Massa de produto que se formaria de 1 g do material de partida com 100% de conversão (1 quando é recuperação). */
  fator: number;
  conta: string;
}
export type Valores = Record<string, number>;
export interface DadoPublico {
  experimento: string;
  valores: Valores;
  semestre: string;
  credito: string | null;
}

const m = coAcac.massas_atomicas;
const M_CARBONATO = 3 * m.Na + m.Co + 3 * m.C + 9 * m.O + 3 * (2 * m.H + m.O); // Na₃[Co(CO₃)₃]·3H₂O
const M_CO_ACAC = m.Co + 15 * m.C + 21 * m.H + 6 * m.O; // [Co(C₅H₇O₂)₃]
const { alcool, ester } = fischer.literatura.propriedades;
const { benzaldeido, dba } = aldolica.literatura;

export const EXPERIMENTOS: ExperimentoReal[] = [
  {
    slug: 'sintese-aas', nome: 'Síntese do AAS', resultado: 'Rendimento',
    partida: { id: 'partida', rotulo: 'Ácido salicílico usado', max: 50 },
    produto: { id: 'produto', rotulo: 'AAS seco obtido', max: 80 },
    fator: aas.reagentes.aas.M_g_mol / aas.reagentes.acido_salicilico.M_g_mol,
    conta: '1 mol de ácido salicílico dá 1 mol de AAS, com anidrido acético em excesso',
  },
  {
    slug: 'co-acac3', nome: '[Co(acac)₃]', resultado: 'Rendimento',
    partida: { id: 'partida', rotulo: 'Na₃[Co(CO₃)₃]·3H₂O usado', max: 50 },
    produto: { id: 'produto', rotulo: '[Co(acac)₃] seco obtido', max: 50 },
    fator: M_CO_ACAC / M_CARBONATO,
    conta: '1 mol de Na₃[Co(CO₃)₃]·3H₂O dá 1 mol de [Co(acac)₃], com acetilacetona suficiente',
  },
  {
    slug: 'acetato-de-isoamila', nome: 'Esterificação de Fischer', resultado: 'Rendimento',
    partida: { id: 'partida', rotulo: 'Álcool isoamílico usado', max: 200 },
    produto: { id: 'produto', rotulo: 'Acetato de isoamila obtido', max: 300 },
    fator: ester.M / alcool.M,
    conta: '1 mol de álcool dá 1 mol de éster, com ácido acético em excesso',
  },
  {
    slug: 'aldolica-cruzada', nome: 'Dibenzalacetona (aldólica cruzada)', resultado: 'Rendimento',
    partida: { id: 'partida', rotulo: 'Benzaldeído usado', max: 100 },
    produto: { id: 'produto', rotulo: 'Dibenzalacetona seca obtida', max: 120 },
    fator: dba.M / (2 * benzaldeido.M),
    conta: '2 mol de benzaldeído dão 1 mol de dibenzalacetona, com acetona suficiente',
  },
  {
    slug: 'recristalizacao-acetanilida', nome: 'Recristalização da acetanilida', resultado: 'Recuperação',
    partida: { id: 'partida', rotulo: 'Sólido bruto pesado', max: 100 },
    produto: { id: 'produto', rotulo: 'Sólido puro e seco', max: 100 },
    fator: 1, conta: 'massa pura dividida pela massa bruta',
  },
  {
    slug: 'ciclo-do-cobre', nome: 'Ciclo do cobre', resultado: 'Recuperação',
    partida: { id: 'partida', rotulo: 'Cobre no começo', max: 20 },
    produto: { id: 'produto', rotulo: 'Cobre no fim', max: 20 },
    fator: 1, conta: 'massa de cobre no fim dividida pela do começo',
  },
];
export const experimentoReal = (slug: string) => EXPERIMENTOS.find((e) => e.slug === slug);

/** Aceita vírgula ou ponto. Devolve null se não for um número positivo. */
export function lerNumero(texto: string): number | null {
  const limpo = texto.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(limpo)) return null;
  const n = Number(limpo);
  return n > 0 ? n : null;
}

/** Porcentagem de rendimento ou recuperação. */
export function resultado(e: ExperimentoReal, v: Valores): number {
  return (100 * v[e.produto.id]) / (v[e.partida.id] * e.fator);
}

/** Acima de 100% é possível (produto úmido ou impuro); acima disto, quase certamente é erro de digitação. */
export const LIMITE_PCT = 200;

export function problema(e: ExperimentoReal, v: Partial<Record<string, number | null>>): string | null {
  for (const c of [e.partida, e.produto]) {
    const n = v[c.id];
    if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) return `Falta a massa: ${c.rotulo.toLowerCase()}.`;
    if (n > c.max) return `${c.rotulo}: ${String(n).replace('.', ',')} g parece muito. O valor está em gramas?`;
  }
  if (resultado(e, v as Valores) > LIMITE_PCT) return 'O produto pesa bem mais do que seria possível. Confira as duas massas.';
  return null;
}

/** O semestre de hoje e os anteriores: '2027/1', '2026/2'… */
export function semestres(hoje = new Date(), n = 4): string[] {
  let ano = hoje.getFullYear();
  let s = hoje.getMonth() < 6 ? 1 : 2;
  return Array.from({ length: n }, () => {
    const atual = `${ano}/${s}`;
    if (s === 1) { s = 2; ano -= 1; } else s = 1;
    return atual;
  });
}

/** Descarta o que não dá para calcular: a lista vem de fora do repositório. */
export function resultadosDe(e: ExperimentoReal, dados: DadoPublico[]): (DadoPublico & { pct: number })[] {
  return dados
    .filter((d) => d.experimento === e.slug && d.valores && !problema(e, d.valores))
    .map((d) => ({ ...d, pct: resultado(e, d.valores) }))
    .sort((x, y) => x.pct - y.pct);
}

export function mediana(ordenados: number[]): number {
  const k = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 ? ordenados[k] : (ordenados[k - 1] + ordenados[k]) / 2;
}
