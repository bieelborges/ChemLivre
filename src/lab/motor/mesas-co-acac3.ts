// ============================================================
// mesas-co-acac3.ts — o que vai em cada MESA DE CÁLCULO da bancada 1.
// Cartões com os números do procedimento (Bauer e Drinkard, 1960) e dos
// catálogos (densidades), as fórmulas químicas, a equação balanceada e
// os desafios. Os números vêm de src/data/lab/co-acac3-bancada.json.
// ============================================================
import dados from '../../data/lab/co-acac3-bancada.json';
import type { Grandeza } from '../modelos/grandezas';
import { massaMolarDetalhada } from '../modelos/grandezas';
import type { Bancada } from './bancada.svelte';

export const pesos = dados.massas_atomicas as unknown as Record<string, number>;
const prop = (id: string) => dados.propriedades_reagentes.lista.find((r) => r.id === id)!;
const BD = 'Bauer e Drinkard, JACS 1960';
const cat = (id: string) => `catálogo Sigma-Aldrich (${prop(id).temperatura_C} °C)`;

// espécies (os nomes servem de chave: precisam ser iguais nos cartões e na equação)
export const E = {
  nitrato: 'Co(NO₃)₂·6H₂O',
  bicarb: 'NaHCO₃',
  h2o2sol: 'H₂O₂ 30%',
  h2o2: 'H₂O₂',
  inter: 'Na₃[Co(CO₃)₃]·3H₂O',
  acac: 'Hacac',
  hno3sol: 'HNO₃ 70%',
  hno3: 'HNO₃',
  produto: '[Co(acac)₃]',
};

const c = (id: string, simbolo: string, especie: string, valor: number, unidade: string, origem: string, extra: Partial<Grandeza> = {}): Grandeza => ({
  id,
  simbolo,
  especie,
  valor,
  unidade,
  origem,
  ...extra,
});

// ---------------- síntese ----------------
export const cartoesSintese: Grandeza[] = [
  c('m-nitrato', 'm', E.nitrato, 29.1, 'g', BD, { casas: 1 }),
  c('m-bicarb', 'm', E.bicarb, 42.0, 'g', BD, { casas: 1 }),
  c('V-h2o2', 'V', E.h2o2sol, 10, 'mL', BD, { casas: 0 }),
  c('w-h2o2', 'w', E.h2o2sol, prop('h2o2').w_pct, '%', 'rótulo do frasco', { soluto: E.h2o2 }),
  c('rho-h2o2', 'ρ', E.h2o2sol, prop('h2o2').rho_g_mL, 'g/mL', cat('h2o2'), { casas: 2 }),
  c('m-inter', 'm', E.inter, 3.6, 'g', BD, { casas: 1 }),
  c('m-acac', 'm', E.acac, 3.0, 'g', BD, { casas: 1 }),
  c('rho-acac', 'ρ', E.acac, prop('acacH').rho_g_mL, 'g/mL', cat('acacH'), { casas: 3 }),
  c('V-hno3', 'V', E.hno3sol, 2.0, 'mL', BD, { casas: 1 }),
  c('w-hno3', 'w', E.hno3sol, prop('hno3').w_pct, '%', 'rótulo do frasco', { soluto: E.hno3 }),
  c('rho-hno3', 'ρ', E.hno3sol, prop('hno3').rho_g_mL, 'g/mL', cat('hno3'), { casas: 3 }),
  c('m-obtida', 'm', E.produto, 3.4, 'g', `obtida (${BD})`, { casas: 1 }),
];

export const quimicasSintese = [
  { id: 'q-nitrato', especie: E.nitrato, formula: 'Co(NO3)2·6H2O' },
  { id: 'q-bicarb', especie: E.bicarb, formula: 'NaHCO3' },
  { id: 'q-h2o2', especie: E.h2o2, formula: 'H2O2' },
  { id: 'q-inter', especie: E.inter, formula: 'Na3[Co(CO3)3]·3H2O' },
  { id: 'q-acac', especie: E.acac, formula: 'C5H8O2' },
  { id: 'q-hno3', especie: E.hno3, formula: 'HNO3' },
  { id: 'q-produto', especie: E.produto, formula: '[Co(C5H7O2)3]' },
];

/**
 * Equação da 2ª etapa, balanceada por contagem de átomos (confira: Na, Co, C, H, N, O).
 * Na₃[Co(CO₃)₃]·3H₂O + 3 Hacac + 3 HNO₃ → [Co(acac)₃] + 3 NaNO₃ + 3 CO₂ + 6 H₂O
 */
export const equacaoSintese = {
  texto: 'Na₃[Co(CO₃)₃]·3H₂O + 3 Hacac + 3 HNO₃ → [Co(acac)₃] + 3 NaNO₃ + 3 CO₂ + 6 H₂O',
  coef: { [E.inter]: 1, [E.acac]: 3, [E.hno3]: 3, [E.produto]: 1 } as Record<string, number>,
};

const M = (f: string) => massaMolarDetalhada(f, pesos).total;

export function objetivosSintese(b: Bancada) {
  const nNitrato = 29.1 / M('Co(NO3)2·6H2O');
  const mTeo = (3.6 / M('Na3[Co(CO3)3]·3H2O')) * M('[Co(C5H7O2)3]');
  const h = prop('hno3');
  const p = prop('h2o2');
  return [
    {
      id: 'mols',
      texto: `Quantidade de matéria de ${E.nitrato} em 29,1 g`,
      simbolo: 'n',
      especie: E.nitrato,
      valor: nNitrato,
      unidade: 'mol',
      aoAcertar: (g: Grandeza) => {
        b.respMols = String(g.valor);
        b.conferirMols();
      },
    },
    {
      id: 'teorico',
      texto: `Massa teórica de ${E.produto} a partir de 3,6 g do intermediário`,
      simbolo: 'm',
      especie: E.produto,
      valor: mTeo,
      unidade: 'g',
      aoAcertar: (g: Grandeza) => {
        b.respTeorico = String(g.valor);
        b.conferirTeorico();
      },
    },
    { id: 'hno3', texto: `Quantidade de ${E.hno3} em 2,0 mL de HNO₃ 70% (confira: ≈ 3 por Co?)`, simbolo: 'n', especie: E.hno3, valor: (h.rho_g_mL * 2.0 * h.w_pct) / 100 / M('HNO3'), unidade: 'mol', opcional: true },
    { id: 'h2o2', texto: `Quantidade de ${E.h2o2} em 10 mL de H₂O₂ 30% (está em excesso?)`, simbolo: 'n', especie: E.h2o2, valor: (p.rho_g_mL * 10 * p.w_pct) / 100 / M('H2O2'), unidade: 'mol', opcional: true },
    { id: 'acac', texto: 'Volume de acetilacetona a medir para ter 3,0 g', simbolo: 'V', especie: E.acac, valor: 3.0 / prop('acacH').rho_g_mL, unidade: 'mL', opcional: true },
    { id: 'rend', texto: 'Rendimento da síntese (3,4 g obtidos)', simbolo: 'η', especie: E.produto, valor: 3.4 / mTeo, unidade: '1', opcional: true },
  ];
}

// ---------------- padrões (espectrofotometria) ----------------
const est = dados.solucao_estoque;
export const cartoesPadroes: Grandeza[] = [
  c('m-ref', 'm', E.produto, est.massa_mg, 'mg', 'reagente de referência, pesado', { casas: 1 }),
  c('V-estoque', 'V', 'balão do estoque', est.balao_mL, 'mL', 'balão volumétrico de 25 mL', { casas: 2 }),
  ...dados.pipetas_volumetricas_mL.valores
    .filter((v) => v < 25)
    .map((v) => c(`pip-${v}`, 'V', `pipeta ${v} mL`, v, 'mL', 'pipeta volumétrica (ISO 648)', { casas: 2 })),
  c('V-balao', 'V', 'balão do padrão', 25, 'mL', 'balão volumétrico de 25 mL', { casas: 2 }),
];
export const quimicasPadroes = [{ id: 'q-produto', especie: E.produto, formula: '[Co(C5H7O2)3]' }];
export const objetivosPadroes = () => [
  { id: 'estoque', texto: `Concentração do estoque de ${E.produto}`, simbolo: 'c', especie: E.produto, valor: est.massa_mg / 1000 / M('[Co(C5H7O2)3]') / (est.balao_mL / 1000), unidade: 'mol/L' },
];
