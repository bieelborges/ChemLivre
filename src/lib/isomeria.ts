// ============================================================
// isomeria.ts — o MODELO PURO dos estereoisômeros do octaedro (módulo 9).
// Responde, sem desenhar nada, às perguntas que as telas (src/components/coordenacao/) só mostram:
//   1. quantos estereoisômeros tem um complexo octaédrico (MA₄B₂, MA₃B₃, M(AA)₃…)?
//   2. quais deles são quirais (formam pares de enantiômeros)?
//   3. dois arranjos são sobreponíveis (o mesmo isômero, só girado)?
//   4. qual o descritor de cada um (cis/trans, fac/mer, Δ/Λ)?
// Sem DOM e sem Svelte. As contagens do livro ficam em src/data/coordenacao.json e os testes conferem.
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), seção 9.3, p. 315–322
// (página impressa = PDF − 15). Tabela 9.6 (p. 319): número de estereoisômeros e de pares de enantiômeros.
//
// COMO A CONTA É FEITA (força bruta, a ideia do método de Bailar do livro, p. 318–320, feita pelo computador):
//   · o octaedro tem 6 sítios: +x, −x, +y, −y, +z, −z (geometria idealizada);
//   · espalhamos os ligantes de todas as 720 maneiras (6! permutações dos sítios);
//   · um quelato bidentado só pode ocupar dois sítios VIZINHOS (cis, 90°); nunca opostos (trans, 180°):
//     a cadeia do ligante é curta demais para abraçar o metal;
//   · duas distribuições são o MESMO isômero se uma das 24 ROTAÇÕES do octaedro leva uma na outra;
//   · um isômero é QUIRAL se a sua imagem no espelho não coincide com ele depois de nenhuma rotação.
// Analogia: é como contar os jeitos de pintar as faces de um dado. Dois dados pintados são "o mesmo" se dá para
// girar um até ficar igual ao outro; o dado no espelho conta como outro só se nenhum giro o iguala ao original.
// ============================================================

import dados from '../data/coordenacao.json';

// ---------- geometria idealizada ----------
export type Vec = [number, number, number];
/** Os 6 sítios do octaedro idealizado, nesta ordem: +x, −x, +y, −y, +z, −z. Os pares opostos (trans) são 0–1, 2–3, 4–5. */
export const SITIOS: readonly Vec[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
export const NOME_DO_SITIO = ['+x', '−x', '+y', '−y', '+z', '−z'] as const;
/** Sítio oposto (trans) a cada sítio. */
export const OPOSTO = [1, 0, 3, 2, 5, 4] as const;
export const ehTrans = (i: number, j: number) => OPOSTO[i] === j;
export const ehCis = (i: number, j: number) => i !== j && !ehTrans(i, j);

/** Matriz 3×3 (linhas). */
export type Matriz = [Vec, Vec, Vec];
/** Uma operação de simetria do octaedro: a matriz e o efeito nos sítios (sítio i vai para o sítio perm[i]). */
export interface Operacao {
  matriz: Matriz;
  perm: number[];
  /** +1 = rotação (própria); −1 = envolve espelho (imprópria) */
  det: 1 | -1;
}

const mulMV = (m: Matriz, v: Vec): Vec => [
  m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
  m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
  m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
];
const sitioDe = (v: Vec) => SITIOS.findIndex((s) => Math.abs(s[0] - v[0]) + Math.abs(s[1] - v[1]) + Math.abs(s[2] - v[2]) < 1e-9);

/**
 * As 48 operações que levam o octaedro nele mesmo são as matrizes de "permutação com sinal":
 * cada linha tem um único ±1 (troca eixos e inverte sentidos). Determinante +1 = rotação (24, o grupo O);
 * −1 = rotação seguida de espelho (as outras 24; juntas formam o grupo Oₕ).
 */
function gerarOperacoes(): Operacao[] {
  const permsEixos: [number, number, number][] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  const paridade = (p: number[]) => {
    let inv = 0;
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (p[i] > p[j]) inv++;
    return inv % 2 === 0 ? 1 : -1;
  };
  const ops: Operacao[] = [];
  for (const p of permsEixos) {
    for (let sinais = 0; sinais < 8; sinais++) {
      const s = [sinais & 1 ? -1 : 1, sinais & 2 ? -1 : 1, sinais & 4 ? -1 : 1];
      const m: Matriz = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      for (let i = 0; i < 3; i++) m[i][p[i]] = s[i];
      const det = (paridade(p) * s[0] * s[1] * s[2]) as 1 | -1;
      ops.push({ matriz: m, perm: SITIOS.map((v) => sitioDe(mulMV(m, v))), det });
    }
  }
  // a identidade primeiro (útil para os testes e para o controle plantado)
  ops.sort((a, b) => Number(b.perm.every((k, i) => k === i)) - Number(a.perm.every((k, i) => k === i)));
  return ops;
}
/** Todas as 48 operações do octaedro (Oₕ). */
export const OPERACOES: readonly Operacao[] = gerarOperacoes();
/** Só as 24 rotações (grupo O): é o grupo que decide se dois arranjos são o mesmo isômero. */
export const ROTACOES: readonly Operacao[] = OPERACOES.filter((o) => o.det === 1);
/** Um espelho: o plano yz (x → −x). Qualquer espelho serve para testar quiralidade. */
export const ESPELHO: Operacao = OPERACOES.find((o) => o.det === -1 && o.perm.join() === '1,0,2,3,4,5')!;

// ---------- arranjos ----------
/**
 * Um arranjo: o rótulo do átomo doador em cada sítio e as "pontes" de cada quelato (pares de sítios
 * ligados pela mesma cadeia). Rótulo maiúsculo e minúsculo são ligantes diferentes (como no Miessler:
 * em M(AA)(BB)cd, "c" e "d" são monodentados distintos de A e B).
 */
export interface Arranjo {
  rotulos: string[];
  /** pares [i, j] (i < j) de sítios ligados pela cadeia de um quelato */
  pontes: [number, number][];
}

const normPonte = (a: number, b: number): [number, number] => (a < b ? [a, b] : [b, a]);

/** Aplica uma operação (o que estava no sítio i passa para o sítio perm[i]). */
export function aplicar(op: Pick<Operacao, 'perm'>, a: Arranjo): Arranjo {
  const rotulos: string[] = new Array(6);
  a.rotulos.forEach((r, i) => (rotulos[op.perm[i]] = r));
  const pontes = a.pontes.map(([i, j]) => normPonte(op.perm[i], op.perm[j])).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return { rotulos, pontes };
}
const chave = (a: Arranjo) => a.rotulos.join(',') + '|' + a.pontes.map((p) => p.join('-')).join(' ');

/** Chave canônica: a menor chave entre todas as rotações do arranjo. Mesmo isômero ⇔ mesma chave canônica. */
export function chaveCanonica(a: Arranjo, grupo: readonly Pick<Operacao, 'perm'>[] = ROTACOES): string {
  let melhor: string | null = null;
  for (const g of grupo) {
    const k = chave(aplicar(g, a));
    if (melhor === null || k < melhor) melhor = k;
  }
  return melhor!;
}
/** A imagem no espelho de um arranjo. */
export const espelhar = (a: Arranjo) => aplicar(ESPELHO, a);
/** Dois arranjos são sobreponíveis se alguma ROTAÇÃO leva um no outro (espelho não vale). */
export const saoSobreponiveis = (a: Arranjo, b: Arranjo) => chaveCanonica(a) === chaveCanonica(b);
/** Quiral = não é sobreponível à própria imagem no espelho (Miessler, p. 317). */
export const ehQuiral = (a: Arranjo) => !saoSobreponiveis(a, espelhar(a));

/**
 * A operação (das 48) que leva `de` em `para`, se existir. Com `propria: true` procura só rotações
 * (mesmo isômero); com `propria: false` só as impróprias (o enantiômero). A tela usa isso para
 * "mostrar o giro" que faz um painel coincidir com o outro.
 */
export function operacaoQueLeva(de: Arranjo, para: Arranjo, propria: boolean): Operacao | undefined {
  const alvo = chave(para);
  return OPERACOES.find((o) => (o.det === 1) === propria && chave(aplicar(o, de)) === alvo);
}

// ---------- fórmulas ----------
/** Um ligante da fórmula: a sequência de átomos doadores (["A"] monodentado; ["A","A"] quelato simétrico; ["A","B"] assimétrico). */
export type Ligante = string[];

/**
 * Lê a notação do Miessler (Tabela 9.6): "MA4B2", "MABCDEF", "M(AA)3", "M(AA)(BB)cd", "M(AB)(CD)ef", "M(ABCBA)d".
 * Letras fora de parênteses são monodentadas; um grupo entre parênteses é UM ligante, com um doador por letra.
 */
export function lerFormula(formula: string): Ligante[] {
  const f = formula.replace(/\s/g, '');
  if (!f.startsWith('M')) throw new Error(`Fórmula sem metal M: ${formula}`);
  const lig: Ligante[] = [];
  let i = 1;
  const numero = () => {
    let n = '';
    while (i < f.length && /[0-9]/.test(f[i])) n += f[i++];
    return n ? Number(n) : 1;
  };
  while (i < f.length) {
    if (f[i] === '(') {
      const fim = f.indexOf(')', i);
      if (fim < 0) throw new Error(`Parêntese aberto em ${formula}`);
      const doadores = f.slice(i + 1, fim).split('');
      i = fim + 1;
      const n = numero();
      for (let k = 0; k < n; k++) lig.push([...doadores]);
    } else if (/[A-Za-z]/.test(f[i])) {
      const r = f[i++];
      const n = numero();
      for (let k = 0; k < n; k++) lig.push([r]);
    } else throw new Error(`Caractere inesperado "${f[i]}" em ${formula}`);
  }
  const total = lig.reduce((s, l) => s + l.length, 0);
  if (total !== 6) throw new Error(`${formula} tem ${total} átomos doadores; o octaedro tem 6`);
  return lig;
}

// ---------- enumeração ----------
export interface Isomero {
  /** um representante do isômero (numa orientação "bonita" para desenhar) */
  arranjo: Arranjo;
  chave: string;
  quiral: boolean;
  /** chave do enantiômero (igual à própria se aquiral) */
  chaveEspelho: string;
  /** cis/trans, fac/mer, Δ/Λ… (ver `descrever`) */
  descricao: string;
}
export interface Contagem {
  formula: string;
  /** todos os estereoisômeros distintos, cada enantiômero contado separado (como na Tabela 9.6) */
  isomeros: Isomero[];
  estereoisomeros: number;
  paresEnantiomeros: number;
  /** diastereoisômeros: isômeros contando cada par de enantiômeros uma vez só */
  diastereoisomeros: number;
}
export interface OpcoesContagem {
  /** grupo usado para juntar arranjos iguais (padrão: as 24 rotações). Trocar é o controle plantado do teste. */
  grupo?: readonly Pick<Operacao, 'perm'>[];
  /** permitir quelato em sítios trans (ERRADO de propósito: só para o controle plantado do teste) */
  permitirQuelatoTrans?: boolean;
}

function permutacoes(n: number): number[][] {
  if (n === 0) return [[]];
  const res: number[][] = [];
  for (const p of permutacoes(n - 1)) for (let k = 0; k <= p.length; k++) res.push([...p.slice(0, k), n - 1, ...p.slice(k)]);
  return res;
}
const PERMS6 = permutacoes(6);

/** Pontuação de "beleza" de uma orientação: o ligante mais raro em cima (+z), depois à direita (+x). Só para desenhar. */
function orientacaoBonita(a: Arranjo): Arranjo {
  const freq = new Map<string, number>();
  a.rotulos.forEach((r) => freq.set(r, (freq.get(r) ?? 0) + 1));
  const peso = (r: string) => 10 - (freq.get(r) ?? 0) * 1.5 + (r < 'a' ? 0 : -0.5);
  // preferência de lugar: +z (topo) > −z (base) > +x (direita) > −x > +y > −y (eixo da profundidade por último)
  const pref = [3, 2, 1, 0, 5, 4];
  let melhor = a;
  let nota = -Infinity;
  for (const g of ROTACOES) {
    const b = aplicar(g, a);
    let n = 0;
    b.rotulos.forEach((r, i) => (n += peso(r) * pref[i]));
    // quelatos: preferir pontes que não fiquem só na profundidade (y)
    for (const [i, j] of b.pontes) n += (i < 2 || j < 2 || i > 3 || j > 3 ? 0.4 : 0) + (i >= 4 || j >= 4 ? 0.2 : 0);
    if (n > nota + 1e-9) {
      nota = n;
      melhor = b;
    }
  }
  return melhor;
}

/** Enumera os estereoisômeros octaédricos de uma fórmula na notação do Miessler. */
export function isomeros(formula: string, opcoes: OpcoesContagem = {}): Contagem {
  const grupo = opcoes.grupo ?? ROTACOES;
  const ligantes = lerFormula(formula);
  // os doadores em fila, lembrando a qual ligante cada um pertence
  const doadores: { r: string; lig: number }[] = [];
  ligantes.forEach((l, k) => l.forEach((r) => doadores.push({ r, lig: k })));

  const vistos = new Map<string, Arranjo>();
  for (const p of PERMS6) {
    // o doador d vai para o sítio p[d]
    const rotulos: string[] = new Array(6);
    const pontes: [number, number][] = [];
    let valido = true;
    for (let d = 0; d < 6; d++) {
      rotulos[p[d]] = doadores[d].r;
      if (d > 0 && doadores[d - 1].lig === doadores[d].lig) {
        // doadores seguidos do mesmo ligante: a cadeia liga os dois sítios, que precisam ser cis
        if (!opcoes.permitirQuelatoTrans && ehTrans(p[d - 1], p[d])) valido = false;
        pontes.push(normPonte(p[d - 1], p[d]));
      }
    }
    if (!valido) continue;
    pontes.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const a = { rotulos, pontes };
    const k = chaveCanonica(a, grupo);
    if (!vistos.has(k)) vistos.set(k, a);
  }
  const lista: Isomero[] = [...vistos.entries()].map(([k, a]) => {
    const ke = chaveCanonica(espelhar(a), grupo);
    const arranjo = orientacaoBonita(a);
    return { arranjo, chave: k, quiral: ke !== k, chaveEspelho: ke, descricao: descrever(arranjo) };
  });
  // ordem estável: aquirais primeiro, depois os pares de enantiômeros lado a lado
  const ordenada = ordenarPares(lista);
  const quirais = ordenada.filter((i) => i.quiral).length;
  return {
    formula,
    isomeros: ordenada,
    estereoisomeros: ordenada.length,
    paresEnantiomeros: quirais / 2,
    diastereoisomeros: ordenada.length - quirais / 2,
  };
}
/** Põe cada enantiômero logo depois do seu par (Δ antes de Λ quando houver). */
function ordenarPares(lista: Isomero[]): Isomero[] {
  const aquirais = lista.filter((i) => !i.quiral).sort((a, b) => a.descricao.localeCompare(b.descricao, 'pt'));
  const quirais = lista.filter((i) => i.quiral);
  const res: Isomero[] = [...aquirais];
  const usados = new Set<string>();
  const ordem = [...quirais].sort((a, b) => a.descricao.localeCompare(b.descricao, 'pt'));
  for (const q of ordem) {
    if (usados.has(q.chave)) continue;
    const par = quirais.find((o) => o.chave === q.chaveEspelho);
    if (!par) {
      // só acontece com um grupo "quebrado" (controle plantado do teste): o par não aparece na lista
      res.push(q);
      usados.add(q.chave);
      continue;
    }
    const [p1, p2] = q.descricao.startsWith('Λ') && par.descricao.startsWith('Δ') ? [par, q] : [q, par];
    res.push(p1, p2);
    usados.add(p1.chave).add(p2.chave);
  }
  return res;
}

// ---------- descritores ----------
const sub = (v: Vec, w: Vec): Vec => [v[0] - w[0], v[1] - w[1], v[2] - w[2]];
const pv = (v: Vec, w: Vec): Vec => [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]];
const pe = (v: Vec, w: Vec) => v[0] * w[0] + v[1] * w[1] + v[2] * w[2];

/**
 * Sentido da hélice formada por dois quelatos (convenção das retas reversas da IUPAC, a mesma do Δ/Λ do Miessler,
 * p. 321): cada quelato é um segmento entre os seus dois doadores. Se, andando ao longo de um, o outro gira como
 * um parafuso comum (hélice de mão direita) → Δ; mão esquerda → Λ.
 * Conta: com u e v as direções dos dois segmentos e d o vetor entre eles,  sinal[(u × v)·d · (u·v)] < 0 ⇒ Δ.
 * (Para uma hélice direita r(t) = (cos t, sen t, ct), c > 0, a conta dá negativo: conferido no teste.)
 * Devolve 0 quando os dois segmentos são coplanares ou perpendiculares (sem hélice definida).
 */
export function sentidoDaHelice(p: [number, number], q: [number, number], pos: readonly Vec[] = SITIOS): -1 | 0 | 1 {
  const u = sub(pos[p[1]], pos[p[0]]);
  const v = sub(pos[q[1]], pos[q[0]]);
  const mp: Vec = [(pos[p[0]][0] + pos[p[1]][0]) / 2, (pos[p[0]][1] + pos[p[1]][1]) / 2, (pos[p[0]][2] + pos[p[1]][2]) / 2];
  const mq: Vec = [(pos[q[0]][0] + pos[q[1]][0]) / 2, (pos[q[0]][1] + pos[q[1]][1]) / 2, (pos[q[0]][2] + pos[q[1]][2]) / 2];
  const t = pe(pv(u, v), sub(mq, mp)) * pe(u, v);
  if (Math.abs(t) < 1e-9) return 0;
  return t < 0 ? 1 : -1; // +1 = Δ (mão direita), −1 = Λ
}

/** Δ, Λ ou nada, para arranjos com dois ou mais quelatos bidentados (todos os pares precisam concordar). */
export function deltaLambda(a: Arranjo): 'Δ' | 'Λ' | null {
  if (a.pontes.length < 2) return null;
  let soma = 0;
  let pares = 0;
  for (let i = 0; i < a.pontes.length; i++)
    for (let j = i + 1; j < a.pontes.length; j++) {
      const s = sentidoDaHelice(a.pontes[i], a.pontes[j]);
      if (s === 0) continue;
      if (soma !== 0 && Math.sign(soma) !== s) return null; // pares discordam: sem um único sentido
      soma += s;
      pares++;
    }
  if (pares === 0) return null;
  return soma > 0 ? 'Δ' : 'Λ';
}

/**
 * Um nome curto para o isômero, na linguagem do livro:
 *   · ligante que aparece 2 vezes (monodentado): cis ou trans (p. 314);
 *   · 3 vezes: fac (numa face) ou mer (num meridiano) (p. 317);
 *   · quiral com quelatos: Δ ou Λ (p. 321); quiral sem quelatos: "quiral".
 */
export function descrever(a: Arranjo): string {
  const emPonte = new Set(a.pontes.flat());
  const posicoes = new Map<string, number[]>();
  a.rotulos.forEach((r, i) => {
    if (emPonte.has(i)) return;
    posicoes.set(r, [...(posicoes.get(r) ?? []), i]);
  });
  const partes: string[] = [];
  const contagemTotal = new Map<string, number>();
  a.rotulos.forEach((r) => contagemTotal.set(r, (contagemTotal.get(r) ?? 0) + 1));
  const rotulosOrd = [...posicoes.keys()].sort();
  const temDupla = rotulosOrd.filter((r) => posicoes.get(r)!.length === 2);
  for (const r of rotulosOrd) {
    const p = posicoes.get(r)!;
    if (p.length === 2) {
      // em MA₄B₂ só o "B" importa (os quatro A seguem); se há mais de uma dupla, cita cada uma
      const t = ehTrans(p[0], p[1]) ? 'trans' : 'cis';
      partes.push(temDupla.length > 1 ? `${r} ${t}` : t);
    } else if (p.length === 3) {
      const algumTrans = ehTrans(p[0], p[1]) || ehTrans(p[0], p[2]) || ehTrans(p[1], p[2]);
      const nome = algumTrans ? 'mer' : 'fac';
      if (!partes.includes(nome)) partes.push(nome); // em MA₃B₃ os dois rótulos dão o mesmo nome
    }
  }
  // dois monodentados diferentes que aparecem uma vez só (MA₄BC, M(AA)(BB)cd): estão em cis ou em trans?
  const unicos = rotulosOrd.filter((r) => posicoes.get(r)!.length === 1 && contagemTotal.get(r) === 1);
  if (unicos.length === 2) {
    const [p, q] = unicos.map((r) => posicoes.get(r)![0]);
    partes.push(`${unicos[0]}–${unicos[1]} ${ehTrans(p, q) ? 'trans' : 'cis'}`);
  }
  // com várias duplas, "todos cis" / "todos trans" fica mais legível que a lista
  if (temDupla.length > 1) {
    const rel = partes.filter((t) => temDupla.some((r) => t.startsWith(`${r} `))).map((t) => t.split(' ')[1]);
    if (rel.length === temDupla.length && rel.every((t) => t === rel[0])) {
      const resto = partes.filter((t) => !temDupla.some((r) => t.startsWith(`${r} `)));
      partes.length = 0;
      partes.push(`todos ${rel[0]}`, ...resto);
    }
  }
  // quiralidade: Δ/Λ quando há quelatos que formam hélice; senão só "quiral"
  const quiral = ehQuiral(a);
  if (quiral) {
    const dl = deltaLambda(a);
    if (dl) partes.unshift(dl);
    else partes.push('quiral');
  }
  return partes.join(', ') || 'único';
}

// ---------- dados do livro (para a tela citar) ----------
export interface ContagemDoLivro {
  formula: string;
  estereoisomeros: number;
  pares_enantiomeros: number;
  fonte: string;
  tipo?: string;
  nota?: string;
}
export const CONTAGENS_DO_LIVRO: readonly ContagemDoLivro[] = dados.isomeria.contagens.itens as ContagemDoLivro[];
export const contagemDoLivro = (formula: string) => CONTAGENS_DO_LIVRO.find((c) => c.formula === formula);
