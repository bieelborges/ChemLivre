// ============================================================
// quimica-geral-02-mol-e-estequiometria.ts — modelo puro do módulo 2 de Química Geral.
// Mol e N_A (Russell, vol. 1, Seção 2.4, p. 76–81), composição e fórmulas (Seção 2.5, p. 81–88),
// balanceamento (Seção 2.6, p. 88–90), reagente limitante e rendimento (Seção 2.7, p. 91–101).
// Massas atômicas: src/data/estrutura-atomica.json (CRC 84ª ed.). Dados: src/data/quimica-geral-02-mol-e-estequiometria.json.
// ============================================================
import dados from '../data/quimica-geral-02-mol-e-estequiometria.json';
import atomica from '../data/estrutura-atomica.json';

export type Formula = Record<string, number>;
export const AVOGADRO: number = dados.constante_avogadro.valor;

/** Massas atômicas (u) por símbolo, a partir do CRC 84ª ed. */
export const MASSAS_ATOMICAS: Record<string, number> = Object.fromEntries(
  (atomica.elementos as { simbolo: string; massa_atomica: number | null }[])
    .filter((e) => e.massa_atomica != null)
    .map((e) => [e.simbolo, e.massa_atomica as number]),
);

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const sub = (n: number) => (n === 1 ? '' : String(n).split('').map((c) => SUB[c]).join(''));

/** Escreve a fórmula em Unicode, na ordem em que os elementos foram dados (os dados já seguem a convenção: NH₃, AgNO₃, CHCl₃). */
export function formulaParaTexto(f: Formula): string {
  return Object.entries(f).map(([s, n]) => s + sub(n)).join('');
}

// ---------- massa molar e composição ----------
export function calcularMassaMolar(formula: Formula, tabela: Record<string, number> = MASSAS_ATOMICAS) {
  let total = 0;
  for (const [s, n] of Object.entries(formula)) {
    if (!(s in tabela)) throw new Error(`Elemento sem massa atômica: ${s}`);
    total += n * tabela[s];
  }
  const composicaoPercentual: Record<string, number> = {};
  for (const [s, n] of Object.entries(formula)) composicaoPercentual[s] = (100 * n * tabela[s]) / total;
  return { massaMolar_g_mol: total, composicaoPercentual };
}

// ---------- massa ↔ mols ↔ partículas ----------
export function converterMassaMolsParticulas(p: { massa_g?: number; mols?: number; particulas?: number; massaMolar_g_mol: number }) {
  const { massaMolar_g_mol: M } = p;
  if (!(M > 0)) throw new Error('Massa molar deve ser positiva');
  let mols: number;
  if (p.mols != null) mols = p.mols;
  else if (p.massa_g != null) mols = p.massa_g / M;
  else if (p.particulas != null) mols = p.particulas / AVOGADRO;
  else throw new Error('Informe massa, mols ou partículas');
  return { massa_g: mols * M, mols, particulas: mols * AVOGADRO };
}

// ---------- fórmula empírica e molecular ----------
export interface ResultadoFormula {
  mols: Record<string, number>;
  razoesBrutas: Record<string, number>;
  multiplicadorInteiro: number;
  formulaEmpirica: Formula;
  massaMolarEmpirica: number;
  fatorMolecular: number | null;
  formulaMolecular: Formula | null;
}

/** Entrada: massas (g) ou porcentagens em massa por elemento. Divide pelos mols menores e busca o menor multiplicador (1 a 6) que dê inteiros. */
export function determinarFormulaEmpiricaEMolecular(
  percentuaisOuMassas: Record<string, number>,
  massasAtomicas: Record<string, number> = MASSAS_ATOMICAS,
  massaMolarAproximada?: number,
): ResultadoFormula {
  const mols: Record<string, number> = {};
  for (const [s, m] of Object.entries(percentuaisOuMassas)) {
    if (!(s in massasAtomicas)) throw new Error(`Elemento sem massa atômica: ${s}`);
    mols[s] = m / massasAtomicas[s];
  }
  const menor = Math.min(...Object.values(mols));
  if (!(menor > 0)) throw new Error('Todo elemento precisa de massa positiva');
  const razoesBrutas = Object.fromEntries(Object.entries(mols).map(([s, n]) => [s, n / menor]));
  let k = 0;
  for (let t = 1; t <= 6 && !k; t++) {
    if (Object.values(razoesBrutas).every((r) => Math.abs(r * t - Math.round(r * t)) <= 0.1)) k = t;
  }
  if (!k) throw new Error('Razões não resultam em inteiros pequenos (confira os dados)');
  const formulaEmpirica = Object.fromEntries(Object.entries(razoesBrutas).map(([s, r]) => [s, Math.round(r * k)]));
  const massaMolarEmpirica = calcularMassaMolar(formulaEmpirica, massasAtomicas).massaMolar_g_mol;
  let fatorMolecular: number | null = null;
  let formulaMolecular: Formula | null = null;
  if (massaMolarAproximada != null) {
    fatorMolecular = Math.max(1, Math.round(massaMolarAproximada / massaMolarEmpirica));
    formulaMolecular = Object.fromEntries(Object.entries(formulaEmpirica).map(([s, n]) => [s, n * fatorMolecular!]));
  }
  return { mols, razoesBrutas, multiplicadorInteiro: k, formulaEmpirica, massaMolarEmpirica, fatorMolecular, formulaMolecular };
}

// ---------- balanceamento ----------
type Especie = { formula: Formula; coef: number };
export function verificarBalanceamento(reagentes: Especie[], produtos: Especie[]) {
  const balanco: Record<string, { esquerda: number; direita: number }> = {};
  const somar = (lado: 'esquerda' | 'direita', lista: Especie[]) => {
    for (const e of lista) for (const [s, n] of Object.entries(e.formula)) {
      balanco[s] ??= { esquerda: 0, direita: 0 };
      balanco[s][lado] += n * e.coef;
    }
  };
  somar('esquerda', reagentes);
  somar('direita', produtos);
  return { balanceada: Object.values(balanco).every((b) => b.esquerda === b.direita), balancoPorElemento: balanco };
}

// ---------- reagente limitante e rendimento ----------
export interface ResultadoLimitante {
  limitanteId: string;
  molsReagidosMax: number;
  excessoPorReagente_mol: Record<string, number>;
  excessoPorReagente_g: Record<string, number>;
  rendimentoTeorico_g: number;
  rendimentoPercentual: number | null;
}

/** `molsReagidosMax` = extensão da reação (mol de "evento" da equação). O produto principal é produtos[0]. */
export function resolverEstequiometriaLimitante(
  reagentes: { id: string; coef: number; massa_g: number; massaMolar: number }[],
  produtos: { id: string; coef: number; massaMolar: number }[],
  massaRealProdutoPrincipal_g?: number,
): ResultadoLimitante {
  const ext = reagentes.map((r) => ({ id: r.id, e: r.massa_g / r.massaMolar / r.coef }));
  const menor = ext.reduce((a, b) => (b.e < a.e ? b : a));
  const excessoMol: Record<string, number> = {};
  const excessoG: Record<string, number> = {};
  for (const r of reagentes) {
    const sobra = Math.max(0, r.massa_g / r.massaMolar - menor.e * r.coef);
    excessoMol[r.id] = sobra;
    excessoG[r.id] = sobra * r.massaMolar;
  }
  const p = produtos[0];
  const teorico = menor.e * p.coef * p.massaMolar;
  const pct = massaRealProdutoPrincipal_g != null && teorico > 0 ? (100 * massaRealProdutoPrincipal_g) / teorico : null;
  return { limitanteId: menor.id, molsReagidosMax: menor.e, excessoPorReagente_mol: excessoMol, excessoPorReagente_g: excessoG, rendimentoTeorico_g: teorico, rendimentoPercentual: pct };
}

/** Versão por partículas inteiras (desenho submicroscópico): quantos eventos da equação cabem e o que sobra. */
export function reagirParticulas(reagentes: { id: string; coef: number; n: number }[], produtos: { id: string; coef: number }[]) {
  const eventos = Math.min(...reagentes.map((r) => Math.floor(r.n / r.coef)));
  const limitante = reagentes.reduce((a, b) => (Math.floor(b.n / b.coef) < Math.floor(a.n / a.coef) ? b : a));
  return {
    eventos,
    limitanteId: limitante.id,
    restos: Object.fromEntries(reagentes.map((r) => [r.id, r.n - eventos * r.coef])),
    formados: Object.fromEntries(produtos.map((p) => [p.id, eventos * p.coef])),
  };
}

// ---------- apoio aos componentes ----------
export type Reacao = (typeof dados.reacoes_estequiometricas)[number];
export const REACOES: Reacao[] = dados.reacoes_estequiometricas;
export const massaMolarDe = (f: Formula) => calcularMassaMolar(f).massaMolar_g_mol;

/** Equação em texto, com os coeficientes dados (ou os da reação). */
export function equacaoTexto(r: Reacao, coefs?: number[]): string {
  let i = 0;
  const lado = (l: { formula: Formula; coef: number }[]) =>
    l.map((e) => { const c = coefs ? coefs[i++] : e.coef; return `${c === 1 ? '' : c + ' '}${formulaParaTexto(e.formula)}`; }).join(' + ');
  return `${lado(r.reagentes)} → ${lado(r.produtos)}`;
}

/** Volume molar de uma amostra de 1 mol (cm³) e massa (g). */
export function umMol(id: string) {
  const e = dados.escalas_de_mol.find((x) => x.id === id);
  if (!e) throw new Error(`Substância desconhecida: ${id}`);
  const M = massaMolarDe(e.formula);
  return { massa_g: M, volume_cm3: M / e.densidade_g_cm3, particulas: AVOGADRO };
}
