// ============================================================
// quimica-geral-03-reacoes-em-solucao.ts — modelo puro do módulo 3 de Química Geral.
// Concentração molar e diluição (Brady, vol. 1, Seção 2.11, p. 55 em diante; Russell, vol. 1, Seção 2.8, p. 101–109),
// eletrólitos e regras de solubilidade (Brady, vol. 1, Cap. 6, p. 189–195), gases (Tab. 6.2, p. 197).
// Dados: src/data/quimica-geral-03-reacoes-em-solucao.json.
// ============================================================
import dados from '../data/quimica-geral-03-reacoes-em-solucao.json';

export type Formula = Record<string, number>;
export interface Ion { id: string; texto: string; formula: Formula; carga: number; grupo?: string; poliatomico?: boolean; radical?: string }
export const IONS = dados.ions as Ion[];
export const ESPECIES_NEUTRAS = dados.especies_neutras as { id: string; texto: string; formula: Formula }[];
export const REACOES = dados.reacoes;

export const ion = (id: string): Ion => {
  const i = IONS.find((x) => x.id === id);
  if (!i) throw new Error(`Íon desconhecido: ${id}`);
  return i;
};

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number) => (n === 1 ? '' : String(n).split('').map((c) => SUB[+c]).join(''));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// ---------- concentração e diluição ----------
export function calcularMolaridade(p: { massa_g?: number; mols?: number; massaMolar_g_mol?: number; volume_L: number }) {
  if (!(p.volume_L > 0)) throw new Error('Volume da solução deve ser positivo');
  let mols: number;
  if (p.mols != null) mols = p.mols;
  else if (p.massa_g != null && p.massaMolar_g_mol != null) {
    if (!(p.massaMolar_g_mol > 0)) throw new Error('Massa molar deve ser positiva');
    mols = p.massa_g / p.massaMolar_g_mol;
  } else throw new Error('Informe mols, ou massa e massa molar');
  return { molaridade_mol_L: mols / p.volume_L, mols };
}

/** Resolve a variável que falta em C₁V₁ = C₂V₂ (diluição: C₂ ≤ C₁ e V₂ ≥ V₁). */
export function resolverDiluicao(p: { c1?: number; v1_mL?: number; c2?: number; v2_mL?: number }) {
  const chaves = ['c1', 'v1_mL', 'c2', 'v2_mL'] as const;
  const faltam = chaves.filter((k) => p[k] == null);
  if (faltam.length !== 1) throw new Error('Informe exatamente três das quatro grandezas');
  const v = { ...p } as Required<typeof p>;
  for (const k of chaves) if (p[k] != null && !(p[k]! > 0)) throw new Error('Grandezas devem ser positivas');
  if (faltam[0] === 'c1') v.c1 = (p.c2! * p.v2_mL!) / p.v1_mL!;
  if (faltam[0] === 'v1_mL') v.v1_mL = (p.c2! * p.v2_mL!) / p.c1!;
  if (faltam[0] === 'c2') v.c2 = (p.c1! * p.v1_mL!) / p.v2_mL!;
  if (faltam[0] === 'v2_mL') v.v2_mL = (p.c1! * p.v1_mL!) / p.c2!;
  const eps = 1e-9;
  if (v.v2_mL < v.v1_mL * (1 - eps) || v.c2 > v.c1 * (1 + eps)) {
    throw new Error('Concentração impossível: acrescentar solvente só diminui a concentração (V₂ ≥ V₁ e C₂ ≤ C₁)');
  }
  return { ...v, fatorDiluicao: v.c1 / v.c2, volumeSolventeAdicionado_mL: v.v2_mL - v.v1_mL };
}

/** Mistura sem reação entre soluções do mesmo soluto: os mols se somam e os volumes também (volumes aditivos, aproximação). */
export function misturarSolucoesMesmoSoluto(solucoes: { c_mol_L: number; v_mL: number }[]) {
  if (!solucoes.length) throw new Error('Informe ao menos uma solução');
  const molsTotais = solucoes.reduce((s, x) => s + (x.c_mol_L * x.v_mL) / 1000, 0);
  const vTotal_mL = solucoes.reduce((s, x) => s + x.v_mL, 0);
  if (!(vTotal_mL > 0)) throw new Error('Volume total deve ser positivo');
  return { cFinal_mol_L: (molsTotais * 1000) / vTotal_mL, vTotal_mL, molsTotais };
}

// ---------- titulação ----------
export function titulacaoEstequiometrica(p: { cTitulante_mol_L: number; vTitulante_mL: number; vAnalito_mL: number; coefTitulante: number; coefAnalito: number }) {
  if (!(p.vAnalito_mL > 0) || !(p.coefTitulante > 0) || !(p.coefAnalito > 0)) throw new Error('Volume e coeficientes devem ser positivos');
  const molsTitulante = (p.cTitulante_mol_L * p.vTitulante_mL) / 1000;
  const molsAnalito = (molsTitulante * p.coefAnalito) / p.coefTitulante;
  return { cAnalito_mol_L: (molsAnalito * 1000) / p.vAnalito_mL, molsTitulante, molsAnalito };
}

/** Situação da titulação para um volume de titulante adicionado, com a concentração do analito conhecida. */
export function estadoTitulacao(p: { cTitulante_mol_L: number; vTitulante_mL: number; cAnalito_mol_L: number; vAnalito_mL: number; coefTitulante: number; coefAnalito: number }) {
  const molsTit = (p.cTitulante_mol_L * p.vTitulante_mL) / 1000;
  const molsAn = (p.cAnalito_mol_L * p.vAnalito_mL) / 1000;
  const necessario = (molsAn * p.coefTitulante) / p.coefAnalito;
  const dif = molsTit - necessario;
  const vEquivalencia_mL = (necessario * 1000) / p.cTitulante_mol_L;
  const estado = Math.abs(dif) <= 1e-9 * Math.max(necessario, 1e-12) + 1e-12 ? 'equivalencia' : dif < 0 ? 'antes' : 'depois';
  return { molsTitulante: molsTit, molsAnalito: molsAn, molsTitulanteNecessarios: necessario, excesso_mol: dif, vEquivalencia_mL, estado } as const;
}

// ---------- eletrólitos ----------
/** Brilho relativo da lâmpada: fração ionizada (0 a 1). Só qualitativo: a condutividade real depende também da carga e da mobilidade dos íons. */
export const brilhoRelativo = (percentualIonizado: number) => Math.max(0, Math.min(1, percentualIonizado / 100));

// ---------- solubilidade e precipitação ----------
export type ClasseSolubilidade = 'soluvel' | 'pouco' | 'insoluvel';

/** Aplica as 8 regras (Brady, vol. 1, p. 194–195) na ordem: alcalinos e amônio, nitrato, depois o ânion. */
export function solubilidade(cationId: string, anionId: string): { classe: ClasseSolubilidade; regra: number } {
  const c = ion(cationId);
  const a = ion(anionId);
  if (c.carga <= 0 || a.carga >= 0) throw new Error('Informe um cátion e um ânion');
  if (c.grupo === 'alcalino') return { classe: 'soluvel', regra: 1 };
  if (c.grupo === 'amonio') return { classe: 'soluvel', regra: 2 };
  switch (a.id) {
    case 'NO3-': return { classe: 'soluvel', regra: 3 };
    case 'Cl-':
    case 'I-':
      if (c.id === 'Ag+') return { classe: 'insoluvel', regra: 4 };
      if (c.id === 'Pb2+') return { classe: a.id === 'Cl-' ? 'pouco' : 'insoluvel', regra: 4 };
      return { classe: 'soluvel', regra: 4 };
    case 'SO42-':
      if (c.id === 'Pb2+' || c.id === 'Ba2+') return { classe: 'insoluvel', regra: 5 };
      if (c.id === 'Ca2+' || c.id === 'Ag+') return { classe: 'pouco', regra: 5 };
      return { classe: 'soluvel', regra: 5 };
    case 'OH-':
      if (c.id === 'Ba2+') return { classe: 'soluvel', regra: 7 };
      if (c.id === 'Ca2+') return { classe: 'pouco', regra: 7 };
      return { classe: 'insoluvel', regra: 7 };
    case 'CO32-':
    case 'PO43-':
      return { classe: 'insoluvel', regra: 8 };
    default:
      throw new Error(`Sem regra para o ânion ${a.id}`);
  }
}

const parte = (i: Ion, n: number) => {
  const base = i.poliatomico ? i.radical! : Object.keys(i.formula)[0];
  if (n === 1) return base;
  return (i.poliatomico ? `(${base})` : base) + sub(n);
};

/** Fórmula neutra do sal, pelo cruzamento das cargas (ex.: Pb²⁺ e I⁻ dão PbI₂; Fe³⁺ e SO₄²⁻ dão Fe₂(SO₄)₃). */
export function formulaSal(cationId: string, anionId: string) {
  const c = ion(cationId);
  const a = ion(anionId);
  const g = gcd(c.carga, -a.carga);
  const nC = -a.carga / g;
  const nA = c.carga / g;
  return { texto: parte(c, nC) + parte(a, nA), nCation: nC, nAnion: nA };
}

export function equacaoPrecipitacao(cationId: string, anionId: string) {
  const c = ion(cationId);
  const a = ion(anionId);
  const f = formulaSal(cationId, anionId);
  const coef = (n: number) => (n > 1 ? `${n} ` : '');
  return `${coef(f.nCation)}${c.texto}(aq) + ${coef(f.nAnion)}${a.texto}(aq) → ${f.texto}(s)`;
}

export function preverPrecipitacao(especies: [{ cation: string; anion: string }, { cation: string; anion: string }]) {
  const [A, B] = especies;
  const pares = [
    { cation: A.cation, anion: B.anion },
    { cation: B.cation, anion: A.anion },
  ];
  const solidos: { formula: string; classe: ClasseSolubilidade; regra: number; equacao: string }[] = [];
  const poucoSoluveis: string[] = [];
  const emSolido = new Set<string>();
  for (const p of pares) {
    if (p.cation === 'H+') continue; // H⁺ + ânion é ácido, não sal
    const r = solubilidade(p.cation, p.anion);
    const formula = formulaSal(p.cation, p.anion).texto;
    if (r.classe === 'insoluvel') {
      solidos.push({ formula, classe: r.classe, regra: r.regra, equacao: equacaoPrecipitacao(p.cation, p.anion) });
      emSolido.add(p.cation); emSolido.add(p.anion);
    } else if (r.classe === 'pouco') poucoSoluveis.push(formula);
  }
  const todos = [...new Set([A.cation, A.anion, B.cation, B.anion])];
  return {
    precipita: solidos.length > 0,
    solidos,
    poucoSoluveis,
    espectadores: todos.filter((i) => !emSolido.has(i)),
    equacaoIonicaLiquida: solidos.map((s) => s.equacao).join(' ; '),
  };
}

// ---------- conferência de equações iônicas (átomos e carga) ----------
type Termo = { id: string; coef: number };
const dadosDe = (id: string): { formula: Formula; carga: number; texto: string } => {
  const n = ESPECIES_NEUTRAS.find((x) => x.id === id);
  if (n) return { formula: n.formula, carga: 0, texto: n.texto };
  const i = ion(id);
  return { formula: i.formula, carga: i.carga, texto: i.texto };
};

export function verificarBalancoIonico(reagentes: Termo[], produtos: Termo[]) {
  const soma = (lista: Termo[]) => {
    const atomos: Formula = {};
    let carga = 0;
    for (const t of lista) {
      const d = dadosDe(t.id);
      for (const [s, n] of Object.entries(d.formula)) atomos[s] = (atomos[s] ?? 0) + n * t.coef;
      carga += d.carga * t.coef;
    }
    return { atomos, carga };
  };
  const e = soma(reagentes);
  const d = soma(produtos);
  const elementos = new Set([...Object.keys(e.atomos), ...Object.keys(d.atomos)]);
  const atomosIguais = [...elementos].every((s) => (e.atomos[s] ?? 0) === (d.atomos[s] ?? 0));
  return { atomosIguais, cargaIgual: e.carga === d.carga, cargaEsquerda: e.carga, cargaDireita: d.carga, balanceada: atomosIguais && e.carga === d.carga };
}

/** Íons que sobram em solução depois da reação líquida (mapa id → quantidade), a partir da lista "antes". */
export function ionsDepois(reacao: { antes: { id: string; n: number }[]; liquida: { reagentes: Termo[] } }) {
  const restante = new Map(reacao.antes.map((x) => [x.id, x.n]));
  for (const r of reacao.liquida.reagentes) restante.set(r.id, (restante.get(r.id) ?? 0) - r.coef);
  return [...restante.entries()].map(([id, n]) => ({ id, n }));
}

export const textoDe = (id: string) => dadosDe(id).texto;
