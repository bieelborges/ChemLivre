// ============================================================
// grandezas.ts — a "mesa de cálculo" do laboratório (funções puras).
//
// Ideia: toda fórmula de preparo de soluções pode ser escrita como
//   (produto de grandezas) = (produto de grandezas)
// Ex.: n = m/M  ⇔  n·M = m;   c = n/V  ⇔  c·V = n;   c₁V₁ = c₂V₂.
// Escrita assim, QUALQUER grandeza pode ser isolada do mesmo jeito:
//   x = (produto do outro lado) / (produto das demais do lado de x).
// É o que o aluno faz ao "derivar" a fórmula; aqui o computador faz a
// conta, converte unidades (mL → L, mg → g, % → fração) e mostra quais
// unidades se cancelam.
// Símbolos da IUPAC (Livro Verde): m massa, n quantidade de matéria,
// M massa molar, V volume, c concentração em quantidade de matéria,
// ρ massa específica (densidade), w fração mássica, η rendimento.
// ============================================================

export type Dim = 'massa' | 'quantidade' | 'volume' | 'massaMolar' | 'concentracao' | 'densidade' | 'fracao';

/** Unidades aceitas: dimensão, fator para a unidade de referência da dimensão e "mapa" para cancelar. */
export const UNIDADES: Record<string, { dim: Dim; fator: number; mapa: Record<string, number> }> = {
  g: { dim: 'massa', fator: 1, mapa: { g: 1 } },
  mg: { dim: 'massa', fator: 1e-3, mapa: { mg: 1 } },
  mol: { dim: 'quantidade', fator: 1, mapa: { mol: 1 } },
  mmol: { dim: 'quantidade', fator: 1e-3, mapa: { mmol: 1 } },
  L: { dim: 'volume', fator: 1, mapa: { L: 1 } },
  mL: { dim: 'volume', fator: 1e-3, mapa: { mL: 1 } },
  'g/mol': { dim: 'massaMolar', fator: 1, mapa: { g: 1, mol: -1 } },
  'mol/L': { dim: 'concentracao', fator: 1, mapa: { mol: 1, L: -1 } },
  'mmol/L': { dim: 'concentracao', fator: 1e-3, mapa: { mmol: 1, L: -1 } },
  'g/mL': { dim: 'densidade', fator: 1, mapa: { g: 1, mL: -1 } },
  '%': { dim: 'fracao', fator: 0.01, mapa: {} },
  '1': { dim: 'fracao', fator: 1, mapa: {} },
};

export const NOME_DIM: Record<Dim, string> = {
  massa: 'uma massa',
  quantidade: 'uma quantidade de matéria',
  volume: 'um volume',
  massaMolar: 'uma massa molar',
  concentracao: 'uma concentração',
  densidade: 'uma densidade',
  fracao: 'uma fração (ou %)',
};

/** Converte um valor entre unidades da mesma dimensão. */
export function converter(valor: number, de: string, para: string): number {
  const a = UNIDADES[de];
  const b = UNIDADES[para];
  if (!a || !b || a.dim !== b.dim) throw new Error(`Não dá para converter ${de} em ${para}`);
  return (valor * a.fator) / b.fator;
}

/** Um cartão de grandeza: "m(Co(NO₃)₂·6H₂O) = 29,1 g". */
export interface Grandeza {
  id: string;
  simbolo: string; // m, n, V, M, c, ρ, w, η
  especie: string; // substância, solução ou vidraria a que se refere
  valor: number;
  unidade: string;
  /** de onde veio (artigo, catálogo, cálculo do aluno) */
  origem?: string;
  /** para frações mássicas: o soluto da solução */
  soluto?: string;
  /** true quando foi o aluno que calculou */
  calculada?: boolean;
  /** casas decimais do dado como foi escrito (2,0 mL tem 1): mantém os algarismos significativos */
  casas?: number;
}

export interface Variavel {
  simbolo: string;
  nome: string;
  dim: Dim;
  /** unidade em que a conta é feita (as entradas são convertidas para ela) */
  unidade: string;
}

export interface Formula {
  id: string;
  nome: string;
  /** produto do lado esquerdo = produto do lado direito (ids das variáveis) */
  ladoA: string[];
  ladoB: string[];
  vars: Record<string, Variavel>;
  /** a variável isolada na forma em que a fórmula costuma aparecer */
  usual: string;
  /** espécie do resultado (ou erro, se as entradas não combinam) */
  especie: (incognita: string, e: Record<string, Grandeza>) => { especie: string; soluto?: string } | { erro: string };
}

const mesma = (a: Grandeza | undefined, b: Grandeza | undefined) => !a || !b || a.especie === b.especie;
const primeira = (e: Record<string, Grandeza>) => Object.values(e)[0]?.especie ?? '';

export const FORMULAS: Formula[] = [
  {
    id: 'nmM',
    nome: 'Quantidade de matéria',
    ladoA: ['n', 'M'],
    ladoB: ['m'],
    usual: 'n',
    vars: {
      n: { simbolo: 'n', nome: 'quantidade de matéria', dim: 'quantidade', unidade: 'mol' },
      M: { simbolo: 'M', nome: 'massa molar', dim: 'massaMolar', unidade: 'g/mol' },
      m: { simbolo: 'm', nome: 'massa', dim: 'massa', unidade: 'g' },
    },
    especie: (_x, e) => {
      const g = Object.values(e);
      if (g.some((a) => g.some((b) => !mesma(a, b)))) return { erro: 'Massa, massa molar e quantidade precisam ser da MESMA substância.' };
      return { especie: primeira(e) };
    },
  },
  {
    id: 'cnV',
    nome: 'Concentração',
    ladoA: ['c', 'V'],
    ladoB: ['n'],
    usual: 'c',
    vars: {
      c: { simbolo: 'c', nome: 'concentração', dim: 'concentracao', unidade: 'mol/L' },
      V: { simbolo: 'V', nome: 'volume da solução', dim: 'volume', unidade: 'L' },
      n: { simbolo: 'n', nome: 'quantidade de matéria', dim: 'quantidade', unidade: 'mol' },
    },
    especie: (_x, e) => ({ especie: (e.n ?? e.c)?.especie ?? primeira(e) }),
  },
  {
    id: 'rhomV',
    nome: 'Densidade',
    ladoA: ['rho', 'V'],
    ladoB: ['m'],
    usual: 'rho',
    vars: {
      rho: { simbolo: 'ρ', nome: 'densidade', dim: 'densidade', unidade: 'g/mL' },
      V: { simbolo: 'V', nome: 'volume', dim: 'volume', unidade: 'mL' },
      m: { simbolo: 'm', nome: 'massa', dim: 'massa', unidade: 'g' },
    },
    especie: (_x, e) => {
      if (e.rho && e.m && e.rho.especie !== e.m.especie) return { erro: 'A densidade e a massa precisam ser do mesmo material.' };
      if (e.rho && e.V && e.rho.especie !== e.V.especie) return { erro: 'A densidade e o volume precisam ser do mesmo material.' };
      const r = e.rho ?? e.m ?? e.V;
      return { especie: r?.especie ?? '', soluto: r?.soluto };
    },
  },
  {
    id: 'w',
    nome: 'Fração mássica (% m/m)',
    ladoA: ['w', 'msol'],
    ladoB: ['ms'],
    usual: 'w',
    vars: {
      w: { simbolo: 'w', nome: 'fração mássica', dim: 'fracao', unidade: '1' },
      msol: { simbolo: 'm(solução)', nome: 'massa da solução', dim: 'massa', unidade: 'g' },
      ms: { simbolo: 'm(soluto)', nome: 'massa do soluto', dim: 'massa', unidade: 'g' },
    },
    especie: (x, e) => {
      if (e.w && e.msol && e.w.especie !== e.msol.especie) return { erro: 'A fração mássica e a massa da solução precisam ser da mesma solução.' };
      if (x === 'ms') return { especie: e.w?.soluto ?? e.msol?.soluto ?? '' };
      return { especie: (e.w ?? e.msol)?.especie ?? '', soluto: e.ms?.especie };
    },
  },
  {
    id: 'diluicao',
    nome: 'Diluição',
    ladoA: ['c1', 'V1'],
    ladoB: ['c2', 'V2'],
    usual: 'c2',
    vars: {
      c1: { simbolo: 'c₁', nome: 'concentração inicial', dim: 'concentracao', unidade: 'mmol/L' },
      V1: { simbolo: 'V₁', nome: 'volume retirado (pipeta)', dim: 'volume', unidade: 'mL' },
      c2: { simbolo: 'c₂', nome: 'concentração final', dim: 'concentracao', unidade: 'mmol/L' },
      V2: { simbolo: 'V₂', nome: 'volume final (balão)', dim: 'volume', unidade: 'mL' },
    },
    especie: (_x, e) => ({ especie: (e.c1 ?? e.c2)?.especie ?? '' }),
  },
  {
    id: 'rendimento',
    nome: 'Rendimento',
    ladoA: ['eta', 'mteo'],
    ladoB: ['mobt'],
    usual: 'eta',
    vars: {
      eta: { simbolo: 'η', nome: 'rendimento', dim: 'fracao', unidade: '1' },
      mteo: { simbolo: 'm(teórica)', nome: 'massa teórica', dim: 'massa', unidade: 'g' },
      mobt: { simbolo: 'm(obtida)', nome: 'massa obtida', dim: 'massa', unidade: 'g' },
    },
    especie: (_x, e) => ({ especie: (e.mobt ?? e.mteo)?.especie ?? '' }),
  },
];

/** Proporção estequiométrica a partir de uma equação balanceada: n_B/ν_B = n_A/ν_A. */
export function proporcao(coef: Record<string, number>, especieB: string): Formula {
  return {
    id: `proporcao:${especieB}`,
    nome: `Proporção (→ ${especieB})`,
    ladoA: ['nB'],
    ladoB: ['nA'],
    usual: 'nB',
    vars: {
      nA: { simbolo: 'n', nome: 'quantidade do reagente', dim: 'quantidade', unidade: 'mol' },
      nB: { simbolo: 'n', nome: `quantidade de ${especieB}`, dim: 'quantidade', unidade: 'mol' },
    },
    especie: (x, e) => {
      if (x === 'nB') {
        if (e.nA && coef[e.nA.especie] === undefined) return { erro: `${e.nA.especie} não aparece na equação.` };
        return { especie: especieB };
      }
      return { especie: '?' };
    },
  };
}

// ---------------- resolver uma fórmula ----------------

export interface Fator {
  simbolo: string;
  valor: number;
  unidade: string;
  casas?: number;
}
export interface Token {
  u: string;
  cortado: boolean;
}
export interface Resolucao {
  valor: number;
  unidade: string;
  /** "29,1 mg = 0,0291 g": conversões feitas antes da conta */
  conversoes: { de: Fator; para: Fator }[];
  numerador: Fator[];
  denominador: Fator[];
  /** unidades de cima e de baixo, com as que se cancelam marcadas */
  unidadesCima: Token[];
  unidadesBaixo: Token[];
  /** fator numérico puro (coeficientes estequiométricos) */
  coeficiente: number;
}

/** Forma isolada: x = (numerador) / (denominador), em ids de variáveis. */
export function isolar(f: Formula, x: string): { num: string[]; den: string[] } {
  if (f.ladoA.includes(x)) return { num: [...f.ladoB], den: f.ladoA.filter((v) => v !== x) };
  if (f.ladoB.includes(x)) return { num: [...f.ladoA], den: f.ladoB.filter((v) => v !== x) };
  throw new Error(`${x} não está na fórmula ${f.id}`);
}

/** A grandeza cabe neste espaço? (mesma dimensão) */
export function cabe(v: Variavel, g: Grandeza): boolean {
  return UNIDADES[g.unidade]?.dim === v.dim;
}

/**
 * Resolve f para a incógnita x com as entradas dadas (ids → cartões).
 * coefs: multiplicador puro opcional (proporção estequiométrica: ν_B/ν_A).
 */
export function resolver(f: Formula, x: string, entradas: Record<string, Grandeza>, coeficiente = 1): Resolucao {
  const { num, den } = isolar(f, x);
  const conversoes: Resolucao['conversoes'] = [];
  const fator = (id: string): Fator => {
    const v = f.vars[id];
    const g = entradas[id];
    if (!g) throw new Error(`Falta ${v.simbolo} (${v.nome})`);
    if (!cabe(v, g)) throw new Error(`${v.simbolo} pede ${NOME_DIM[v.dim]}`);
    const valor = converter(g.valor, g.unidade, v.unidade);
    if (g.unidade !== v.unidade) {
      conversoes.push({ de: { simbolo: v.simbolo, valor: g.valor, unidade: g.unidade, casas: g.casas }, para: { simbolo: v.simbolo, valor, unidade: v.unidade } });
      return { simbolo: v.simbolo, valor, unidade: v.unidade };
    }
    return { simbolo: v.simbolo, valor, unidade: v.unidade, casas: g.casas };
  };
  const numerador = num.map(fator);
  const denominador = den.map(fator);
  const produto = (l: Fator[]) => l.reduce((p, a) => p * a.valor, 1);
  const valor = (coeficiente * produto(numerador)) / produto(denominador);
  // unidades: o que sobe e o que desce; cancela os pares iguais
  const cima: string[] = [];
  const baixo: string[] = [];
  const poe = (u: string, sinal: 1 | -1) => {
    for (const [base, e] of Object.entries(UNIDADES[u].mapa)) {
      const alvo = e * sinal > 0 ? cima : baixo;
      for (let k = 0; k < Math.abs(e); k++) alvo.push(base);
    }
  };
  numerador.forEach((a) => poe(a.unidade, 1));
  denominador.forEach((a) => poe(a.unidade, -1));
  const unidadesCima: Token[] = cima.map((u) => ({ u, cortado: false }));
  const unidadesBaixo: Token[] = baixo.map((u) => ({ u, cortado: false }));
  for (const t of unidadesCima) {
    const par = unidadesBaixo.find((b) => !b.cortado && b.u === t.u);
    if (par) {
      t.cortado = true;
      par.cortado = true;
    }
  }
  return { valor, unidade: f.vars[x].unidade, conversoes, numerador, denominador, unidadesCima, unidadesBaixo, coeficiente };
}

// ---------------- massa molar a partir da fórmula ----------------

const SUB: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };

/** Lê uma fórmula ("Co(NO3)2·6H2O", "Na₃[Co(CO₃)₃]·3H₂O") e conta os átomos de cada elemento. */
export function composicao(formula: string): Record<string, number> {
  const s = [...formula].map((c) => SUB[c] ?? c).join('').replace(/\s/g, '');
  let i = 0;
  const numero = () => {
    let t = '';
    while (i < s.length && /[0-9]/.test(s[i])) t += s[i++];
    return t ? Number(t) : 1;
  };
  const soma = (a: Record<string, number>, b: Record<string, number>, k: number) => {
    for (const [el, n] of Object.entries(b)) a[el] = (a[el] ?? 0) + n * k;
    return a;
  };
  function grupo(fim?: string): Record<string, number> {
    const out: Record<string, number> = {};
    while (i < s.length && s[i] !== fim) {
      const c = s[i];
      if (c === '(' || c === '[') {
        i++;
        const dentro = grupo(c === '(' ? ')' : ']');
        i++; // fecha
        soma(out, dentro, numero());
      } else if (c === '·' || c === '.' || c === '•') {
        i++;
        const k = numero();
        soma(out, grupo(fim), k);
        return out;
      } else if (/[A-Z]/.test(c)) {
        let el = s[i++];
        while (i < s.length && /[a-z]/.test(s[i])) el += s[i++];
        soma(out, { [el]: 1 }, numero());
      } else throw new Error(`Não entendi "${c}" na fórmula ${formula}`);
    }
    return out;
  }
  return grupo();
}

/** Massa molar com a tabela de contribuição de cada elemento. */
export function massaMolarDetalhada(formula: string, pesos: Record<string, number>) {
  const comp = composicao(formula);
  const linhas = Object.entries(comp).map(([el, n]) => {
    const A = pesos[el];
    if (A === undefined) throw new Error(`Sem peso atômico para ${el}`);
    return { el, n, A, parcial: n * A };
  });
  return { linhas, total: linhas.reduce((s, l) => s + l.parcial, 0) };
}

/** Número com k algarismos significativos, vírgula decimal (pt-BR). */
export function sig(x: number, k = 4): string {
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  const casas = Math.max(0, k - 1 - e);
  return x.toFixed(Math.min(casas, 8)).replace('.', ',');
}

/**
 * Número para exibir: valores "limpos" (até 3 casas, como os dados do procedimento:
 * 29,1 g; 0,025 L) aparecem como são; os calculados, com 4 algarismos significativos.
 */
export function num(x: number, casas?: number): string {
  if (casas !== undefined) return x.toFixed(casas).replace('.', ',');
  const limpo = Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-9 && Math.abs(x) >= 0.001;
  return limpo ? String(Number(x.toFixed(3))).replace('.', ',') : sig(x, 4);
}
