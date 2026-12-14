// ============================================================
// nomenclatura.ts — o MODELO PURO dos nomes de complexos (módulo 9).
// Recebe as PEÇAS de um complexo (metal, estado de oxidação, ligantes) e devolve o nome, montado regra por regra.
// A tela (src/components/coordenacao/ConstrutorDeNomes.svelte) só mostra os passos que esta função devolve.
// Sem DOM e sem Svelte. As regras (texto e página) estão em src/data/coordenacao.json → nomenclatura.regras.
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), seção 9.2, regras 1–9, p. 314–315
// (página impressa = PDF − 15); nomes de ligantes nas Tabelas 9.2–9.4 (p. 311–313).
// IUPAC: Hartshorn et al., Brief guide to the nomenclature of inorganic chemistry, Pure Appl. Chem. 87 (2015) 1039–1049.
//
// DECISÕES DESTE MODELO (declaradas na tela; ver `divergencias` no JSON):
//   (i)  nomes de ligante como no Miessler em português ("amino", "cloro", "aqua"); a IUPAC 2005/2015 usa
//        "ammine" e "chlorido" (p. 1042–1043). E SEM elisão de vogal: o prefixo fica inteiro. Quando o prefixo
//        termina na mesma vogal com que o ligante começa, põe-se hífen, como o próprio livro faz em
//        "tetra-aminodiclorocobalto(III)" (regra 7, p. 314) e "penta-aquabromocromo(III)" (respostas, p. 616).
//        O livro alterna: nas regras 2, 4, 6 e 8 ele elide ("tetramino", p. 314). O IUPAC 2015 não elide nem
//        põe hífen ("tetraaqua", p. 1042). Ligante que começa com h perde o h depois do prefixo, como na resposta
//        "Tetraidroxiferrato(III)" (p. 616): tetra + hidroxo = tetraidroxo (só esse exemplo; generalização a conferir).
//   (ii) o estado de oxidação vai entre parênteses junto ao NOME DO METAL, como no Exercício 9.2c
//        ("diaminotetrabromocobaltato(III) de potássio", p. 315) e na IUPAC (p. 1043);
//        não no fim do nome do sal (forma da regra 1 do livro, "hexacianoferrato de potássio(III)").
//   (iii) a ordem alfabética ignora o prefixo de quantidade (regra 4, p. 314): "tetra-amino" entra pelo "a".
//   (iv) nomes compostos e quelantes vão entre parênteses com bis/tris/tetraquis (regra 3, p. 314).
// Analogia: é como escrever um endereço. Cada peça tem o seu lugar fixo (ligantes antes do metal, o número no fim),
// e a ordem das ruas (ligantes) é a do catálogo, pela primeira letra do nome, não pelo número da casa.
// ============================================================
import dados from '../data/coordenacao.json';

// ---------- peças ----------
export interface LiganteDoNome {
  id: string;
  /** como aparece no nome (Miessler pt-BR) */
  nome: string;
  /** fórmula para a tela */
  formula: string;
  carga: number;
  denticao: number;
  /** nome composto ou quelante: vai entre parênteses e usa bis/tris (regra 3, p. 314) */
  composto: boolean;
  fonte: string;
}
const T92 = 'Miessler, 5ª ed., p. 311 (Tab. 9.2)';
const T93 = 'Miessler, 5ª ed., p. 312 (Tab. 9.3)';
const T94 = 'Miessler, 5ª ed., p. 313 (Tab. 9.4)';
/**
 * Ligantes que o construtor oferece. Carga e dentição vêm do JSON do bibliógrafo (mesmo `id`);
 * aqui só fica o NOME que entra no nome do complexo, com a página de onde ele veio.
 */
const NOMES: Record<string, { nome: string; composto: boolean; fonte: string }> = {
  NH3: { nome: 'amina', composto: false, fonte: 'Miessler, 5ª ed., p. 312 (Tab. 9.2 cont., "amina"); IUPAC/SBQ: ligante NH₃ = amina (a regra 5, p. 314, escreve "amino")' },
  H2O: { nome: 'aqua', composto: false, fonte: 'Miessler, 5ª ed., p. 314 (regra 5) e p. 311 (Tab. 9.2)' },
  Cl: { nome: 'cloro', composto: false, fonte: T92 },
  Br: { nome: 'bromo', composto: false, fonte: T92 },
  CN: { nome: 'ciano', composto: false, fonte: T92 },
  OH: { nome: 'hidroxo', composto: false, fonte: T92 },
  CO: { nome: 'carbonila', composto: false, fonte: T92 },
  'NO2-N': { nome: 'nitrito-N', composto: true, fonte: T92 },
  'NO2-O': { nome: 'nitrito-O', composto: true, fonte: T92 },
  'SCN-S': { nome: 'tiocianato-S', composto: true, fonte: T92 },
  'NCS-N': { nome: 'tiocianato-N', composto: true, fonte: T92 },
  py: { nome: 'piridina', composto: true, fonte: 'Miessler, 5ª ed., p. 312 (Tab. 9.2, cont.)' },
  en: { nome: 'etilenodiamina', composto: true, fonte: `${T93}; "bis(etilenodiamina)", p. 314` },
  ox: { nome: 'oxalato', composto: true, fonte: `${T94}; "bis(oxalato)platinato(II)", p. 616` },
  acac: { nome: 'acetilacetonato', composto: true, fonte: `${T94}; "tris(acetilacetonato)ferro(III)", p. 315` },
  bipy: { nome: "2,2'-bipiridina", composto: true, fonte: `${T94}; "tris(2,2'-bipiridina)ferro(II)", p. 314` },
  phen: { nome: '1,10-fenantrolina', composto: true, fonte: T94 },
};
interface LiganteJson {
  id: string;
  formula: string;
  carga: number;
  dentição: number;
}
const LIG_JSON = dados.ligantes as unknown as LiganteJson[];
export const LIGANTES: Readonly<Record<string, LiganteDoNome>> = Object.fromEntries(
  Object.entries(NOMES).map(([id, n]) => {
    const j = LIG_JSON.find((l) => l.id === id);
    if (!j) throw new Error(`ligante ${id} ausente de coordenacao.json`);
    return [id, { id, nome: n.nome, formula: j.formula, carga: j.carga, denticao: j['dentição'], composto: n.composto, fonte: n.fonte }];
  }),
);

export interface Metal {
  simbolo: string;
  nome: string;
  /** nome em complexo aniônico (regra 6: sufixo -ato; regra 9: radical latino) */
  nomeAniônico: string;
  fonte: string;
}
/** Metais do construtor. Cada -ato com o exemplo e a página de onde veio; o niquelato não tem exemplo (pendente). */
export const METAIS: Readonly<Record<string, Metal>> = {
  Co: { simbolo: 'Co', nome: 'cobalto', nomeAniônico: 'cobaltato', fonte: 'cobaltato: Miessler, Exercício 9.2c, p. 315' },
  Cr: { simbolo: 'Cr', nome: 'cromo', nomeAniônico: 'cromato', fonte: 'cromato: "oxopentaclorocromato(V)", Miessler, Problema 12.3, p. 463' },
  Fe: { simbolo: 'Fe', nome: 'ferro', nomeAniônico: 'ferrato', fonte: 'ferrato: Miessler, regra 9, p. 315' },
  Ni: { simbolo: 'Ni', nome: 'níquel', nomeAniônico: 'niquelato', fonte: 'niquelato: regra geral do -ato (Miessler, regra 6, p. 314); exemplo "tetracianoniquelato(II) de potássio", K₂[Ni(CN)₄], em material de aula de química inorgânica (Aulas 23 e 24, 2021; sem página, a conferir na fonte impressa)' },
  Cu: { simbolo: 'Cu', nome: 'cobre', nomeAniônico: 'cuprato', fonte: 'cuprato: IUPAC 2015, p. 1043, e Miessler, respostas, p. 616' },
  Pt: { simbolo: 'Pt', nome: 'platina', nomeAniônico: 'platinato', fonte: 'platinato: Miessler, regra 6, p. 314' },
  Ag: { simbolo: 'Ag', nome: 'prata', nomeAniônico: 'argentato', fonte: 'argentato: Miessler, regra 9, p. 315' },
  Au: { simbolo: 'Au', nome: 'ouro', nomeAniônico: 'aurato', fonte: 'aurato: Miessler, regra 9, p. 315' },
};

const REGRAS = dados.nomenclatura.regras as { n: number; regra: string; fonte: string }[];
const PREF_SIMPLES = REGRAS.find((r) => r.n === 3) as unknown as { prefixos_simples: Record<string, string>; prefixos_compostos: Record<string, string> };
/** Texto e fonte de uma regra do JSON (a tela mostra ao lado do passo). */
export const regra = (n: number) => REGRAS.find((r) => r.n === n)!;

// ---------- utilidades ----------
const ROMANOS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
/** Estado de oxidação em algarismo romano (sistema de Stock, regra 6). 0 vira "0". */
export function romano(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n >= ROMANOS.length) throw new Error(`estado de oxidação fora do construtor: ${n}`);
  return ROMANOS[n];
}
/** Prefixo de quantidade: di, tri… (simples) ou bis, tris… (composto). Um ligante só: sem prefixo. */
export function prefixo(n: number, composto: boolean): string {
  if (n === 1) return '';
  const tabela = composto ? PREF_SIMPLES.prefixos_compostos : PREF_SIMPLES.prefixos_simples;
  const p = tabela[String(n)];
  if (!p) throw new Error(`sem prefixo para ${n}`);
  return p;
}
/**
 * Junta prefixo e nome SEM elisão. Hífen quando o prefixo acaba na vogal com que o nome começa
 * (tetra-amino, regra 7, p. 314; penta-aqua, p. 616; diamino não, pois i ≠ a).
 * Nome que começa com h perde o h: tetra + hidroxo = tetraidroxo, como "Tetraidroxiferrato(III)" (p. 616).
 */
export function juntar(pref: string, nome: string): string {
  if (!pref) return nome;
  if (nome[0].toLowerCase() === 'h') return pref + nome.slice(1);
  const fim = pref.at(-1)!;
  const ini = nome[0].toLowerCase();
  return fim === ini ? `${pref}-${nome}` : pref + nome;
}
/** Chave da ordem alfabética: o nome do ligante sem localizadores nem acentos ("2,2'-bipiridina" → "bipiridina"). */
export function chaveAlfabetica(nome: string): string {
  return nome
    .replace(/^[0-9,'′\s-]+/, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

// ---------- o nome ----------
export interface PecaLigante {
  id: string;
  quantidade: number;
}
export interface Complexo {
  /** símbolo do metal (chave de METAIS) */
  metal: string;
  estadoDeOxidacao: number;
  ligantes: PecaLigante[];
  /** carga da esfera de coordenação; se faltar, é calculada (estado de oxidação + cargas dos ligantes) */
  carga?: number;
}
export interface OpcoesNome {
  /** false = NÃO ordenar os ligantes (ERRADO de propósito: controle plantado do teste) */
  ordemAlfabetica?: boolean;
}
/** Um pedaço do nome, marcado com a regra que o colocou ali (a tela destaca). */
export interface Parte {
  texto: string;
  regra: number;
  /** de qual ligante veio (para destacar a peça correspondente) */
  ligante?: string;
}
export interface Passo {
  regra: number;
  /** o que este passo fez, em uma frase */
  explicacao: string;
  /** o nome como está ao fim do passo */
  partes: Parte[];
  /** índices de `partes` que este passo mudou ou acrescentou */
  novas: number[];
}
export interface ResultadoNome {
  nome: string;
  carga: number;
  numeroDeCoordenacao: number;
  /** a montagem, regra por regra */
  passos: Passo[];
  /** fórmula da esfera, com os ligantes na ordem em que aparecem no nome */
  formula: string;
}

/** Ligantes escritos pela abreviação na fórmula (Tabelas 9.2–9.4 trazem as abreviações). */
const ABREVIADOS = new Set(['py', 'en', 'ox', 'acac', 'bipy', 'phen']);

/** Carga da esfera = estado de oxidação do metal + soma das cargas dos ligantes. */
export function cargaDoComplexo(c: Pick<Complexo, 'estadoDeOxidacao' | 'ligantes'>): number {
  return c.estadoDeOxidacao + c.ligantes.reduce((s, l) => s + LIGANTES[l.id].carga * l.quantidade, 0);
}
export const numeroDeCoordenacao = (ligs: PecaLigante[]) => ligs.reduce((s, l) => s + LIGANTES[l.id].denticao * l.quantidade, 0);

const SOBRESCRITO: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
const SUBSCRITO: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
export const cargaSobrescrita = (q: number) => (q === 0 ? '' : `${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '-'}`.replace(/./g, (c) => SOBRESCRITO[c] ?? c));
const sub = (n: number) => (n === 1 ? '' : String(n).replace(/./g, (c) => SUBSCRITO[c]));

/** O nome de um complexo (só a esfera de coordenação), montado regra por regra. */
export function nomeDoComplexo(c: Complexo, opcoes: OpcoesNome = {}): ResultadoNome {
  const metal = METAIS[c.metal];
  if (!metal) throw new Error(`metal fora do construtor: ${c.metal}`);
  for (const l of c.ligantes) if (!LIGANTES[l.id]) throw new Error(`ligante fora do construtor: ${l.id}`);
  const ligs = c.ligantes.filter((l) => l.quantidade > 0);
  const calculada = cargaDoComplexo({ estadoDeOxidacao: c.estadoDeOxidacao, ligantes: ligs });
  if (c.carga !== undefined && c.carga !== calculada)
    throw new Error(`carga ${c.carga} não bate com o estado de oxidação e os ligantes (${calculada})`);
  const carga = calculada;
  const passos: Passo[] = [];
  const copia = (p: Parte[]) => p.map((x) => ({ ...x }));

  // Passo 1 (regra 5): cada ligante ganha o nome de ligante, na ordem em que as peças foram escolhidas.
  let partes: Parte[] = ligs.map((l) => ({ texto: LIGANTES[l.id].nome, regra: 5, ligante: l.id }));
  passos.push({
    regra: 5,
    explicacao: 'Cada ligante ganha o seu nome de ligante: aniônicos terminam em -o (cloro, ciano); água vira aqua e amônia, amino.',
    partes: copia(partes),
    novas: partes.map((_, i) => i),
  });

  // Passo 2 (regra 4): ordem alfabética pelo nome do ligante, sem contar prefixos.
  const ordenados = opcoes.ordemAlfabetica === false ? [...ligs] : [...ligs].sort((a, b) => chaveAlfabetica(LIGANTES[a.id].nome).localeCompare(chaveAlfabetica(LIGANTES[b.id].nome), 'pt'));
  const mudouOrdem = ordenados.some((l, i) => l.id !== ligs[i].id);
  partes = ordenados.map((l) => ({ texto: LIGANTES[l.id].nome, regra: 4, ligante: l.id }));
  passos.push({
    regra: 4,
    explicacao: mudouOrdem
      ? 'Os ligantes vão em ordem alfabética pelo nome do ligante; o prefixo de quantidade não conta.'
      : 'Os ligantes já estavam em ordem alfabética (o prefixo de quantidade não conta).',
    partes: copia(partes),
    novas: mudouOrdem ? partes.map((_, i) => i) : [],
  });

  // Passo 3 (regra 3): prefixos de quantidade; nomes compostos entre parênteses com bis/tris.
  const novas3: number[] = [];
  partes = ordenados.map((l, i) => {
    const L = LIGANTES[l.id];
    const p = prefixo(l.quantidade, L.composto);
    const texto = L.composto ? `${p}(${L.nome})` : juntar(p, L.nome);
    if (texto !== L.nome) novas3.push(i);
    return { texto, regra: 3, ligante: l.id };
  });
  passos.push({
    regra: 3,
    explicacao: ordenados.some((l) => LIGANTES[l.id].composto)
      ? 'A quantidade vira prefixo (di, tri, tetra…); nome composto ou quelante vai entre parênteses, com bis, tris, tetraquis.'
      : 'A quantidade vira prefixo: di, tri, tetra, penta, hexa (sem cortar vogal; hífen entre vogais iguais).',
    partes: copia(partes),
    novas: novas3,
  });

  // Passo 4 (regras 2, 6 e 9): o metal vem depois dos ligantes; se a esfera é aniônica, -ato (ou radical latino).
  const nomeMetal = carga < 0 ? metal.nomeAniônico : metal.nome;
  partes = [...partes, { texto: nomeMetal, regra: carga < 0 ? (metal.nomeAniônico.startsWith(metal.nome.slice(0, 3)) ? 6 : 9) : 2 }];
  passos.push({
    regra: carga < 0 ? 6 : 2,
    explicacao:
      carga < 0
        ? `A esfera tem carga negativa (${carga}): o metal vem depois dos ligantes com o sufixo -ato${metal.nomeAniônico.startsWith(metal.nome.slice(0, 3)) ? '' : ', a partir do nome latino do símbolo'} (${nomeMetal}).`
        : 'O metal vem depois dos ligantes, com o nome comum (a esfera não é aniônica).',
    partes: copia(partes),
    novas: [partes.length - 1],
  });

  // Passo 5 (regra 6): estado de oxidação em romano, entre parênteses, colado ao nome do metal.
  partes = [...partes, { texto: `(${romano(c.estadoDeOxidacao)})`, regra: 6 }];
  passos.push({
    regra: 6,
    explicacao: `O estado de oxidação do metal (${c.estadoDeOxidacao}) vai em algarismo romano, entre parênteses, logo depois do metal (sistema de Stock).`,
    partes: copia(partes),
    novas: [partes.length - 1],
  });

  const nome = partes.map((p) => p.texto).join('');
  const formula =
    `[${metal.simbolo}` +
    ordenados
      .map((l) => {
        // quelantes e a piridina pela abreviação do livro (en, ox, acac, bipy, phen, py); os outros pela fórmula
        const f = ABREVIADOS.has(l.id) ? l.id : LIGANTES[l.id].formula.replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/u, '');
        const multi = (f.match(/[A-Z]/g) ?? []).length > 1 || ABREVIADOS.has(l.id);
        return (multi ? `(${f})` : f) + sub(l.quantidade);
      })
      .join('') +
    `]${cargaSobrescrita(carga)}`;
  return { nome, carga, numeroDeCoordenacao: numeroDeCoordenacao(ligs), passos, formula };
}

// ---------- sais (regra 1: cátion antes do ânion) ----------
export interface ContraIon {
  id: string;
  nome: string;
  formula: string;
  carga: number;
  fonte: string;
}
/** Os contraíons dos exemplos do livro (regra 1 e Exercício 9.2c). */
export const CONTRAIONS: Readonly<Record<string, ContraIon>> = {
  Cl: { id: 'Cl', nome: 'cloreto', formula: 'Cl', carga: -1, fonte: '"cloreto de diaminaprata(I)" (adaptado de p. 314)' },
  SO4: { id: 'SO4', nome: 'sulfato', formula: 'SO₄', carga: -2, fonte: '"sulfato de tetra-aminacobre(II)" (adaptado de p. 314)' },
  K: { id: 'K', nome: 'potássio', formula: 'K', carga: 1, fonte: '"…cobaltato(III) de potássio", Miessler, Exercício 9.2c, p. 315' },
};
const mdc = (a: number, b: number): number => (b === 0 ? a : mdc(b, a % b));
/**
 * Nome de um sal com um íon complexo (regra 1, p. 314). Em português o ânion vem primeiro na frase:
 *   cátion complexo + ânion simples → "cloreto de diaminoprata(I)";
 *   ânion complexo + cátion simples → "diaminotetrabromocobaltato(III) de potássio".
 * A quantidade de cada íon não aparece no nome (só na fórmula).
 */
export function nomeDoSal(c: Complexo, contraIon: string, opcoes: OpcoesNome = {}): { nome: string; formula: string } {
  const r = nomeDoComplexo(c, opcoes);
  const ci = CONTRAIONS[contraIon];
  if (!ci) throw new Error(`contraíon fora do construtor: ${contraIon}`);
  if (r.carga === 0) throw new Error('complexo neutro não forma sal');
  if (Math.sign(r.carga) === Math.sign(ci.carga)) throw new Error('o contraíon precisa ter carga oposta à do complexo');
  const m = mdc(Math.abs(r.carga), Math.abs(ci.carga));
  const nComplexo = Math.abs(ci.carga) / m;
  const nContra = Math.abs(r.carga) / m;
  const esfera = r.formula.replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/u, '');
  const parteComplexo = nComplexo === 1 ? esfera : `${esfera}${sub(nComplexo)}`;
  const parteContra = nContra === 1 ? ci.formula : ci.formula.length > 2 ? `(${ci.formula})${sub(nContra)}` : `${ci.formula}${sub(nContra)}`;
  if (r.carga > 0) return { nome: `${ci.nome} de ${r.nome}`, formula: parteComplexo + parteContra };
  return { nome: `${r.nome} de ${ci.nome}`, formula: parteContra + parteComplexo };
}
