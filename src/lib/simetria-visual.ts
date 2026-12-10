// ============================================================
// simetria-visual.ts — o MODELO PURO das figuras do módulo 3 (cenas).
// O modelo da simetria em si (aplicar operações, achar elementos, classificar) está em simetria.ts;
// aqui fica o que as FIGURAS precisam calcular a partir dele, sem DOM e sem Svelte:
//   1. escrever símbolos (2C3, σv(xz), A1g) com subscritos, em pedaços que a tela monta;
//   2. potências de uma operação (C3, C3², C3³ = E; S4² = C2);
//   3. a galeria dos grupos (família, tamanho do cartão em escala logarítmica da ordem, quiralidade);
//   4. a tabela de caracteres "viva": qual operação REAL da molécula está em cada coluna e o que ela faz com
//      x, y, z (o caractere é o "quanto o vetor continua o mesmo"); ortogonalidade linha a linha;
//   5. a tabela de produto (operação depois de operação) de um grupo pequeno.
// Tudo é calculado a partir de src/data/simetria.json; nenhum número digitado à mão.
// Os testes (simetria-visual.test.ts) conferem que a geometria das moléculas e a tabela do livro concordam
// (Miessler, Fischer e Tarr, 5ª ed., Apêndice C, p. 625–634), com controle plantado.
// ============================================================
import {
  MOLECULAS,
  centro,
  ehLinear,
  nomeDoElemento,
  operacaoDaMatriz,
  operacoesDoGrupo,
  ordemDoGrupo,
  rotulosDosAtomos,
  tabelaDe,
  type Matriz,
  type Molecula,
  type MoleculaDoModulo,
  type Operacao,
  type OperacaoDoGrupo,
  type TabelaDeCaracteres,
  type TipoOperacao,
  type Vec,
} from './simetria';

// ============================================================
// 1. SÍMBOLOS COM SUBSCRITO
// ============================================================
/** Um pedaço de texto: normal, subscrito ou sobrescrito. A tela faz <sub>/<sup> com isto. */
export interface Parte {
  t: string;
  sub?: boolean;
  sup?: boolean;
}
const MAIUSCULAS_DE_SIMBOLO = 'CSDTOIABEGH'; // letras que levam número/letra subscritos (C3, D3h, A1g, T2u, Gg, Hu…)
const SUFIXOS = 'vhdsigu'; // sufixos de grupo e de representação: C2v, D3h, Td, Cs, Ci, A1g, B2u

/**
 * Quebra um símbolo de Schoenflies ou de representação em pedaços:
 * "2C3" → 2 C ₃; "σv'(yz)" → σ ᵥ ′ (yz); "A1g" → A ₁g; "D∞h" → D ∞h; "C2''" → C ₂ ″; "A1 (Σ+)" → A ₁ (Σ ⁺).
 * Coeficientes na frente (o "2" de 2C3) ficam normais; expoentes já escritos (C5², S10³) também.
 */
export function partesDoSimbolo(s: string): Parte[] {
  const out: Parte[] = [];
  const empurrar = (t: string, sub = false, sup = false) => {
    const ult = out[out.length - 1];
    if (ult && !!ult.sub === sub && !!ult.sup === sup) ult.t += t;
    else out.push({ t, ...(sub ? { sub } : {}), ...(sup ? { sup } : {}) });
  };
  let i = 0;
  let dentro = 0; // dentro de parênteses só C e S levam subscrito: "(=C4²)" sim, "(H1)" (nome de átomo) não
  while (i < s.length) {
    const c = s[i];
    if (c === '(') dentro++;
    if (c === ')') dentro--;
    if (c === "'") {
      // '' = segunda linha (″), ' = linha (′)
      if (s[i + 1] === "'") {
        empurrar('″');
        i += 2;
      } else {
        empurrar('′');
        i++;
      }
      continue;
    }
    if ((MAIUSCULAS_DE_SIMBOLO.includes(c) && (dentro === 0 || c === 'C' || c === 'S')) || c === 'σ') {
      empurrar(c);
      i++;
      let sub = '';
      // números (e ∞) logo depois da letra: C3, D∞h, A1g
      if (c !== 'σ') while (i < s.length && /[0-9∞]/.test(s[i])) sub += s[i++];
      // sufixo minúsculo (um só), se não começa uma palavra (ex.: "cos")
      if (i < s.length && SUFIXOS.includes(s[i]) && !/[a-z]/.test(s[i + 1] ?? '')) sub += s[i++];
      if (sub) empurrar(sub, true);
      continue;
    }
    if (c === 'Σ' && (s[i + 1] === '+' || s[i + 1] === '−' || s[i + 1] === '-')) {
      empurrar('Σ');
      empurrar(s[i + 1] === '+' ? '+' : '−', false, true);
      i += 2;
      continue;
    }
    empurrar(c);
    i++;
  }
  return out;
}
/** O mesmo símbolo como texto simples, para leitor de tela (σv' → σv′). */
export const textoDoSimbolo = (s: string) => s.replace(/''/g, '″').replace(/'/g, '′');

// ============================================================
// 2. POTÊNCIAS DE UMA OPERAÇÃO (Miessler, p. 76–78)
// ============================================================
const mdc = (a: number, b: number): number => (b === 0 ? a : mdc(b, a % b));
const SOBRESCRITO = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sobrescrito = (k: number) => (k === 1 ? '' : String(k).replace(/\d/g, (d) => SOBRESCRITO[Number(d)]));

/**
 * Nome da operação aplicada k vezes seguidas (giro sempre no mesmo sentido), como os livros escrevem.
 * Cn^k: reduz a fração (C6² = C3, C6³ = C2) e Cn^n = E.
 * Sn^k (n par): k par → é uma rotação pura Cn^k (S4² = C2); k = n → E; k ímpar → Sn^k.
 * Sn^k (n ímpar): Sn^n = σh e Sn^(2n) = E (p. 78).
 * σ e i: aplicadas duas vezes voltam ao início (E).
 * Devolve o rótulo e, quando a potência se reduz a outra operação, o "igual a" (ex.: S4² → "C2").
 */
export function potenciaDaOperacao(tipo: TipoOperacao, n: number | undefined, k: number): { rotulo: string; igual?: string } {
  if (tipo === 'E') return { rotulo: 'E' };
  if (tipo === 'sigma' || tipo === 'i') {
    const base = tipo === 'sigma' ? 'σ' : 'i';
    return k % 2 === 0 ? { rotulo: `${base}${sobrescrito(k)}`, igual: 'E' } : { rotulo: k === 1 ? base : `${base}${sobrescrito(k)}`, igual: k === 1 ? undefined : base };
  }
  const N = n ?? 1;
  if (tipo === 'Cn') {
    const r = `C${N}${sobrescrito(k)}`;
    const kk = k % N;
    if (kk === 0) return { rotulo: r, igual: 'E' };
    const d = mdc(kk, N);
    const reduzida = `C${N / d}${sobrescrito(kk / d)}`;
    return reduzida === r ? { rotulo: r } : { rotulo: r, igual: reduzida };
  }
  // Sn
  const r = `S${N}${sobrescrito(k)}`;
  const periodo = N % 2 === 0 ? N : 2 * N;
  const kk = k % periodo;
  if (kk === 0) return { rotulo: r, igual: 'E' };
  if (N % 2 === 1 && kk === N) return { rotulo: r, igual: 'σh' };
  if (kk % 2 === 0) {
    // reflexão aplicada um número par de vezes: sobra só o giro de kk·360°/N
    const giro = kk % N;
    if (giro === 0) return { rotulo: r, igual: 'E' };
    const d = mdc(giro, N);
    return { rotulo: r, igual: `C${N / d}${sobrescrito(giro / d)}` };
  }
  return kk === k ? { rotulo: r } : { rotulo: r, igual: `S${N}${sobrescrito(kk)}` };
}

/**
 * Todas as potências de um elemento até voltar ao início (Miessler, p. 76–78): o eixo C3 gera C3, C3² e C3³ = E;
 * o S4 gera S4, S4² = C2, S4³ e S4⁴ = E; σ e i geram a si mesmas e σ² = i² = E. n = ∞: lista vazia (infinitas).
 */
export function operacoesGeradas(tipo: TipoOperacao, n?: number): { k: number; rotulo: string; igual?: string }[] {
  if (tipo === 'E') return [{ k: 1, rotulo: 'E' }];
  if (n === Infinity) return [];
  const periodo = tipo === 'sigma' || tipo === 'i' ? 2 : tipo === 'Cn' ? n! : n! % 2 === 0 ? n! : 2 * n!;
  return Array.from({ length: periodo }, (_, j) => ({ k: j + 1, ...potenciaDaOperacao(tipo, n, j + 1) }));
}

// ============================================================
// 3. GALERIA DOS GRUPOS DE PONTO
// ============================================================
export type Familia = 'baixa' | 'cn' | 'dn' | 'poliedros' | 'lineares';
/** Famílias na ordem da galeria (a mesma ordem das Tab. 4.2–4.4 do Miessler, p. 82–88). */
export const FAMILIAS: { id: Familia; rotulo: string; explicacao: string }[] = [
  { id: 'baixa', rotulo: 'Baixa simetria', explicacao: 'só E, só um plano ou só um centro de inversão (Tab. 4.2, p. 82)' },
  { id: 'cn', rotulo: 'Grupos C', explicacao: 'um eixo principal, sem C₂ perpendiculares (p. 84–86)' },
  { id: 'dn', rotulo: 'Grupos D', explicacao: 'eixo principal com n eixos C₂ perpendiculares (p. 84–86)' },
  { id: 'poliedros', rotulo: 'Alta simetria (poliedros)', explicacao: 'tetraedro, octaedro, icosaedro (Tab. 4.3, p. 83)' },
  { id: 'lineares', rotulo: 'Lineares', explicacao: 'eixo C∞: infinitas operações (Tab. 4.3, p. 83)' },
];

/** Família de um grupo pelo nome de Schoenflies. */
export function familiaDoGrupo(g: string): Familia {
  if (g === 'C1' || g === 'Cs' || g === 'Ci') return 'baixa';
  if (g.includes('∞')) return 'lineares';
  if (/^(T|O|I)/.test(g)) return 'poliedros';
  if (g.startsWith('D')) return 'dn';
  return 'cn'; // Cn, Cnv, Cnh, S2n
}

/** Lado do cartão (px) para h = 1 e para a maior ordem da galeria. Variação GRANDE de propósito (pedido do Gabriel). */
export const LADO_MINIMO = 64;
export const LADO_MAXIMO = 220;
/**
 * Lado do cartão em escala LOGARÍTMICA da ordem: h = 1 → LADO_MINIMO; h = hMax → LADO_MAXIMO.
 * Por que log: as ordens vão de 1 a 120; em escala linear, 2, 4 e 6 ficariam todos do tamanho mínimo.
 * Grupos infinitos (lineares) ficam com o lado máximo e a tela os desenha tracejados ("fora da escala").
 */
export function ladoDoCartao(h: number, hMax = 120): number {
  if (!Number.isFinite(h)) return LADO_MAXIMO;
  const t = Math.log(h) / Math.log(hMax);
  return Math.round(LADO_MINIMO + (LADO_MAXIMO - LADO_MINIMO) * Math.min(1, Math.max(0, t)));
}

/**
 * Quiral? Uma molécula é quiral quando o grupo só tem rotações próprias (nenhuma σ, i ou Sn):
 * Miessler, 4.4.1, p. 100–101. Pela matriz: determinante +1 (rotação) ou −1 (imprópria).
 * Moléculas lineares têm planos σv: nunca são quirais.
 */
export function ehQuiral(m: Molecula): boolean {
  if (ehLinear(m)) return false;
  return operacoesDoGrupo(m)!.every(({ matriz: M }) => det(M) > 0);
}
const det = (M: Matriz) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);

/** Um cartão da galeria: tudo o que a tela desenha, calculado aqui. */
export interface CartaoDaGaleria {
  molecula: MoleculaDoModulo;
  grupo: string;
  familia: Familia;
  /** ordem h (Infinity para os lineares) */
  ordem: number;
  lado: number;
  quiral: boolean;
}
/** Os cartões, na ordem das famílias e, dentro delas, da menor para a maior ordem. */
export function cartoesDaGaleria(moleculas: MoleculaDoModulo[] = MOLECULAS): CartaoDaGaleria[] {
  const ordemFam = (f: Familia) => FAMILIAS.findIndex((x) => x.id === f);
  const finitas = moleculas.map((m) => ordemDoGrupo(m)).filter(Number.isFinite);
  const hMax = Math.max(...finitas);
  return moleculas
    .map((m) => {
      const ordem = ordemDoGrupo(m);
      return { molecula: m, grupo: m.grupo, familia: familiaDoGrupo(m.grupo), ordem, lado: ladoDoCartao(ordem, hMax), quiral: ehQuiral(m) };
    })
    .sort((a, b) => ordemFam(a.familia) - ordemFam(b.familia) || a.ordem - b.ordem);
}

// ============================================================
// 4. TABELA DE CARACTERES VIVA
// ============================================================
/** Uma coluna da tabela (uma CLASSE de operações), lida do rótulo do livro: "2C3" → 2 operações do tipo C3. */
export interface RotuloDeClasse {
  coeficiente: number;
  /** 'E', 'C', 'S', 'σ' ou 'i' */
  letra: 'E' | 'C' | 'S' | 'σ' | 'i';
  n?: number;
  /** expoente escrito (C5², S10³) */
  k?: number;
  /** v, h ou d (σv, σh, σd) */
  tipo?: string;
  /** número de linhas (′ = 1, ″ = 2) */
  linhas: number;
  /** eixo ou plano escrito entre parênteses: "z", "xz"… */
  coordenadas?: string;
}
const SOB_PARA_NUM: Record<string, string> = { '²': '2', '³': '3', '⁴': '4', '⁵': '5' };
export function lerRotuloDeClasse(r: string): RotuloDeClasse {
  const m = /^(\d*)(E|C|S|σ|i)(\d*)([²³⁴⁵]?)([vhd]?)('*)(?:\((=?[^)]*)\))?$/.exec(r);
  if (!m) throw new Error(`simetria-visual.ts: rótulo de classe que não sei ler: ${r}`);
  const coord = m[7] && !m[7].startsWith('=') ? m[7] : undefined;
  return {
    coeficiente: m[1] ? Number(m[1]) : 1,
    letra: m[2] as RotuloDeClasse['letra'],
    n: m[3] ? Number(m[3]) : undefined,
    k: m[4] ? Number(SOB_PARA_NUM[m[4]]) : undefined,
    tipo: m[5] || undefined,
    linhas: m[6].length,
    coordenadas: coord,
  };
}

const EIXOS: Record<string, Vec> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const paraleloA = (a: Vec, b: Vec) => Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b)) > 1 - 1e-4;
const transposta = (M: Matriz): Matriz => [0, 1, 2].map((i) => [M[0][i], M[1][i], M[2][i]]) as Matriz;
const mult = (A: Matriz, B: Matriz): Matriz => A.map((l) => [0, 1, 2].map((j) => l[0] * B[0][j] + l[1] * B[1][j] + l[2] * B[2][j])) as Matriz;
const iguais = (A: Matriz, B: Matriz) => A.every((l, i) => l.every((v, j) => Math.abs(v - B[i][j]) < 1e-3));

/** Classes de conjugação: g e h·g·h⁻¹ estão na mesma classe (h⁻¹ = transposta, matriz ortogonal). */
export function classesDeConjugacao(ops: OperacaoDoGrupo[]): OperacaoDoGrupo[][] {
  const classes: OperacaoDoGrupo[][] = [];
  const visto = new Set<number>();
  ops.forEach((g, a) => {
    if (visto.has(a)) return;
    const classe: OperacaoDoGrupo[] = [];
    ops.forEach((h) => {
      const c = mult(mult(h.matriz, g.matriz), transposta(h.matriz));
      const idx = ops.findIndex((o) => iguais(o.matriz, c));
      if (idx >= 0 && !visto.has(idx)) {
        visto.add(idx);
        classe.push(ops[idx]);
      }
    });
    classes.push(classe);
  });
  return classes;
}

/** A letra e o n de uma operação achada pelo modelo, no formato dos rótulos do livro. */
function assinatura(o: OperacaoDoGrupo): { letra: RotuloDeClasse['letra']; n?: number; k: number } {
  const t = o.op.tipo;
  if (t === 'E') return { letra: 'E', k: 1 };
  if (t === 'i') return { letra: 'i', k: 1 };
  if (t === 'sigma') return { letra: 'σ', k: 1 };
  return { letra: t === 'Cn' ? 'C' : 'S', n: o.op.n, k: o.op.k ?? 1 };
}

/**
 * O nome do livro para o elemento (σv, σd, C2′…), a partir de nomeDoElemento (simetria.ts), com um acréscimo:
 * nos grupos Cnv com n par ≥ 4 (BrF5, C4v), os planos que passam pelos átomos de fora do eixo são σv e os que
 * ficam ENTRE eles são σd (cabeçalho "2σv, 2σd" do C4v, Apêndice C, p. 627; definição de σd, p. 77).
 * Sem C2 perpendiculares, nomeDoElemento chamaria todos de σv.
 */
export function nomeDoLivro(m: Molecula, op: Operacao): string {
  const nome = nomeDoElemento(m, op);
  if (op.tipo !== 'sigma' || nome !== 'σv') return nome;
  const ops = operacoesDoGrupo(m);
  if (!ops) return nome;
  const nMax = Math.max(1, ...ops.filter((o) => o.op.tipo === 'Cn').map((o) => o.op.n!));
  const temC2perp = ops.some((o) => o.op.tipo === 'Cn' && /C2[′″]/.test(nomeDoElemento(m, o.op)));
  if (nMax < 4 || nMax % 2 === 1 || temC2perp) return nome;
  const c = centro(m);
  const rel = m.atomos.map((a) => [a.x - c[0], a.y - c[1], a.z - c[2]] as Vec);
  const normais = ops.filter((o) => o.op.tipo === 'sigma').map((o) => o.op.normal!);
  const noPlano = (p: Vec, n: Vec) => Math.abs(p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) < 1e-2;
  const passaPorAtomo = rel.some((p) => noPlano(p, op.normal!) && !normais.every((q) => noPlano(p, q)));
  return passaPorAtomo ? 'σv' : 'σd';
}

/** Qual coluna da tabela do livro é cada classe REAL de operações da molécula. */
export interface ColunaViva {
  rotulo: string;
  tamanho: number;
  /** as operações da molécula naquela classe (a primeira é a representante mostrada na tela) */
  operacoes: OperacaoDoGrupo[];
}

/**
 * Casa cada coluna da tabela do livro com uma classe de operações calculada na molécula do grupo.
 * Critérios, nesta ordem: tipo e ordem (C3, σ, S4…), expoente (C5 × C5²), tamanho da classe (6C2 × 3C2 no Oh),
 * eixo/plano escrito no rótulo (C2(z), σv(xz)), e o nome do livro (σv × σd, C2′ × C2″, via nomeDoElemento).
 * Devolve null para grupos sem molécula no JSON ou lineares (ordem infinita).
 */
export function colunasVivas(grupo: string, moleculas: Molecula[] = MOLECULAS): ColunaViva[] | null {
  const tabela = tabelaDe(grupo);
  const mol = (moleculas as MoleculaDoModulo[]).find((m) => m.grupo === grupo);
  if (!tabela || !mol || !tabela.tamanho_das_classes) return null;
  const ops = operacoesDoGrupo(mol);
  if (!ops) return null;
  const livres = classesDeConjugacao(ops);
  const saida: ColunaViva[] = [];
  tabela.operacoes.forEach((rot, c) => {
    const r = lerRotuloDeClasse(rot);
    const tamanho = tabela.tamanho_das_classes![c];
    let cand = livres.filter((cl) => {
      const a = assinatura(cl[0]);
      if (a.letra !== r.letra || cl.length !== tamanho) return false;
      if (r.n !== undefined && a.n !== r.n) return false;
      if ((r.letra === 'C' || r.letra === 'S') && (r.k ?? 1) !== a.k) return false;
      return true;
    });
    if (cand.length > 1 && r.coordenadas) {
      cand = cand.filter((cl) => {
        const o = cl[0].op;
        if (r.letra === 'σ') {
          // plano "xz": a normal é o eixo que falta (y)
          const falta = ['x', 'y', 'z'].find((e) => !r.coordenadas!.includes(e))!;
          return paraleloA(o.normal!, EIXOS[falta]);
        }
        return o.eixo && paraleloA(o.eixo, EIXOS[r.coordenadas!]);
      });
    }
    if (cand.length > 1) {
      // σv × σd e C2′ × C2″: o nome que o livro daria ao elemento
      const esperado = r.letra === 'σ' ? `σ${r.tipo ?? ''}` : `C${r.n}${r.linhas === 2 ? '″' : r.linhas === 1 ? '′' : ''}`;
      const porNome = cand.filter((cl) => nomeDoLivro(mol, cl[0].op) === esperado);
      if (porNome.length) cand = porNome;
    }
    if (cand.length !== 1) throw new Error(`simetria-visual.ts: não achei uma única classe para ${rot} em ${grupo} (${cand.length} candidatas)`);
    livres.splice(livres.indexOf(cand[0]), 1);
    saida.push({ rotulo: rot, tamanho, operacoes: escolherRepresentante(cand[0]) });
  });
  return saida;
}
/** Põe primeiro a operação "mais fácil de ver": giro positivo em torno de +z, plano que contém um eixo de coordenada. */
function escolherRepresentante(classe: OperacaoDoGrupo[]): OperacaoDoGrupo[] {
  const nota = (o: OperacaoDoGrupo) => {
    const d = o.op.eixo ?? o.op.normal;
    if (!d) return 0;
    // prefere eixos alinhados aos de coordenada e, depois, sentido positivo
    const alinhado = Math.max(...d.map(Math.abs));
    return -alinhado * 10 - (d[2] + d[0] * 0.1 + d[1] * 0.01);
  };
  return [...classe].sort((a, b) => nota(a) - nota(b));
}

/** Funções da coluna da direita que são vetores (x, y, z) ou giros (Rx, Ry, Rz), soltos ou em par/trio. */
export type FuncaoLinear = { nome: string; componentes: ('x' | 'y' | 'z')[]; giro: boolean };
/**
 * Lê as funções LINEARES escritas na coluna da direita: "x, Ry; xz" → x, Ry; "(x, y), (Rx, Ry)" → (x, y), (Rx, Ry).
 * Quadráticas (x², xy, xz…) ficam de fora: são para os orbitais d.
 */
export function funcoesLineares(funcoes?: string): FuncaoLinear[] {
  if (!funcoes) return [];
  const saida: FuncaoLinear[] = [];
  // pedaços de nível de cima: separa por vírgula/ponto e vírgula fora de parênteses
  const pedacos: string[] = [];
  let nivel = 0;
  let atual = '';
  for (const c of funcoes) {
    if (c === '(') nivel++;
    if (c === ')') nivel--;
    if ((c === ',' || c === ';') && nivel === 0) {
      pedacos.push(atual.trim());
      atual = '';
    } else atual += c;
  }
  pedacos.push(atual.trim());
  for (const p of pedacos) {
    const interno = p.startsWith('(') && p.endsWith(')') ? p.slice(1, -1) : p;
    const itens = interno.split(',').map((s) => s.trim());
    const giro = itens.every((s) => /^R[xyz]$/.test(s));
    const vetor = itens.every((s) => /^[xyz]$/.test(s));
    if (!giro && !vetor) continue;
    saida.push({ nome: p, componentes: itens.map((s) => s.slice(-1) as 'x' | 'y' | 'z'), giro });
  }
  return saida;
}

const IND = { x: 0, y: 1, z: 2 } as const;
/**
 * Caractere de uma função linear sob a operação de matriz M: o traço do bloco de M nas componentes dela.
 * Um giro (Rx, Ry, Rz) é um vetor "axial": troca de sinal nas operações impróprias, então leva o fator det(M).
 * Ex.: σv(xz) da água deixa x igual (+1) e y vira −y (−1); C2(z) vira x em −x (−1).
 */
export function caractereDaFuncao(M: Matriz, f: FuncaoLinear): number {
  const tr = f.componentes.reduce((s, c) => s + M[IND[c]][IND[c]], 0);
  return f.giro ? det(M) * tr : tr;
}
/** O vetor da função depois da operação (para o desenho "antes → depois"); para giros, já com o det. */
export function imagemDoVetor(M: Matriz, c: 'x' | 'y' | 'z', giro = false): Vec {
  const v = EIXOS[c];
  const s = giro ? det(M) : 1;
  return [0, 1, 2].map((i) => s * (M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2])) as Vec;
}

/**
 * Funções QUADRÁTICAS soltas (fora de parênteses) da coluna da direita: "x²−y²", "xy", "z²", "x²+y²".
 * Servem para conferir as linhas de dimensão 1 que não têm x, y nem z (B1 do C4v, com x²−y²).
 */
export function funcoesQuadraticas(funcoes?: string): string[] {
  if (!funcoes) return [];
  const semPar = funcoes.replace(/\([^)]*\)/g, '');
  return semPar
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter((s) => s && /^[0-9xyz²+−-]+$/.test(s) && /[xyz]/.test(s) && (/²/.test(s) || /[xyz]{2}/.test(s)));
}
/** Valor de uma função quadrática como "2z²−x²−y²" ou "xy" no ponto v. */
export function avaliarQuadratica(expr: string, v: Vec): number {
  const termos = expr.replace(/−/g, '-').match(/[+-]?[^+-]+/g) ?? [];
  return termos.reduce((s, t) => {
    const m = /^([+-]?)(\d*)(.*)$/.exec(t)!;
    const sinal = m[1] === '-' ? -1 : 1;
    const coef = m[2] ? Number(m[2]) : 1;
    let val = 1;
    for (const [, letra, quad] of m[3].matchAll(/([xyz])(²?)/g)) val *= v[IND[letra as 'x']] ** (quad ? 2 : 1);
    return s + sinal * coef * val;
  }, 0);
}
/**
 * Caractere de uma função de dimensão 1 sob M: a função "girada" é f(M⁻¹v) = χ·f(v) (M⁻¹ = transposta).
 * Calcula em um ponto genérico (sem simetria nenhuma, para f(v) ≠ 0).
 */
export function caractereDaQuadratica(M: Matriz, expr: string): number {
  const v: Vec = [0.37, -0.81, 0.53];
  const Mt = transposta(M);
  const w: Vec = [0, 1, 2].map((i) => Mt[i][0] * v[0] + Mt[i][1] * v[1] + Mt[i][2] * v[2]) as Vec;
  return avaliarQuadratica(expr, w) / avaliarQuadratica(expr, v);
}

/**
 * Conjuntos de funções de 2º grau ENTRE PARÊNTESES (linhas de dimensão 2 ou 3): "(x²−y², xy), (xz, yz)" →
 * [["x²−y²", "xy"], ["xz", "yz"]]. É o caso dos orbitais d no Oh: (2z²−x²−y², x²−y²) = eg; (xy, xz, yz) = t2g.
 */
export function gruposQuadraticos(funcoes?: string): string[][] {
  if (!funcoes) return [];
  const saida: string[][] = [];
  for (const m of funcoes.matchAll(/\(([^)]*)\)/g)) {
    const itens = m[1].split(',').map((s) => s.trim());
    if (itens.length > 1 && itens.every((s) => /^[0-9xyz²+−-]+$/.test(s) && (/²/.test(s) || /[xyz]{2}/.test(s)))) saida.push(itens);
  }
  return saida;
}
/**
 * Caractere de um CONJUNTO de funções sob M: cada função "girada" f(M⁻¹v) é escrita como combinação das funções do
 * conjunto (mínimos quadrados em vários pontos) e o caractere é o traço dessa matriz de coeficientes. Se a função
 * girada NÃO cabe no conjunto (o conjunto está na linha errada), devolve NaN: a conferência reprova.
 */
export function caractereDoConjunto(M: Matriz, exprs: string[]): number {
  const k = exprs.length;
  const Mt = transposta(M);
  // pontos "genéricos" fixos (sem simetria): mais pontos que funções
  const pontos: Vec[] = Array.from({ length: 3 * k + 4 }, (_, j) => [Math.sin(1.3 * j + 0.4), Math.cos(2.1 * j + 1.1), Math.sin(0.7 * j + 2.3)] as Vec);
  const F = pontos.map((v) => exprs.map((e) => avaliarQuadratica(e, v)));
  const G = pontos.map((v) => {
    const w: Vec = [0, 1, 2].map((i) => Mt[i][0] * v[0] + Mt[i][1] * v[1] + Mt[i][2] * v[2]) as Vec;
    return exprs.map((e) => avaliarQuadratica(e, w));
  });
  // resolve F·C = G por equações normais (FᵀF)C = FᵀG, com eliminação de Gauss
  const FtF = exprs.map((_, a) => exprs.map((__, b) => pontos.reduce((s, _p, j) => s + F[j][a] * F[j][b], 0)));
  const FtG = exprs.map((_, a) => exprs.map((__, b) => pontos.reduce((s, _p, j) => s + F[j][a] * G[j][b], 0)));
  const C = resolver(FtF, FtG);
  if (!C) return NaN;
  // resíduo: a combinação tem de reproduzir G em todos os pontos
  const residuo = Math.max(...pontos.map((_, j) => Math.max(...exprs.map((__, b) => Math.abs(F[j].reduce((s, f, a) => s + f * C[a][b], 0) - G[j][b])))));
  // tolerância: as matrizes vêm da geometria do JSON (4 casas decimais), não são exatas
  if (residuo > 1e-3) return NaN;
  return exprs.reduce((s, _e, a) => s + C[a][a], 0);
}
/** Eliminação de Gauss com pivô parcial: A·X = B (A n×n, B n×m). null se A for singular. */
function resolver(A: number[][], B: number[][]): number[][] | null {
  const n = A.length;
  const a = A.map((l, i) => [...l, ...B[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-12) return null;
    [a[c], a[p]] = [a[p], a[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r][c] / a[c][c];
      for (let j = c; j < a[r].length; j++) a[r][j] -= f * a[c][j];
    }
  }
  return a.map((l, i) => l.slice(n).map((v) => v / l[i]));
}

/**
 * Regras de NOME das linhas (Miessler, p. 99–100), conferidas contra os próprios caracteres:
 * - letra pela dimensão χ(E): 1 → A ou B; 2 → E; 3 → T; 4 → G; 5 → H;
 * - A × B: A se χ = +1 no eixo de maior ordem (todas as colunas Cn de maior n); nos D_nd com n par e nos S2n vale
 *   o S2n (nota VII, p. 99); nos grupos dos poliedros (T, O, I) todas as de dimensão 1 são A;
 * - 1 × 2 (só nas de dimensão 1): 1 se χ = +1 no C2 perpendicular ao eixo principal; sem ele, no σv
 *   (o D2h, com 1, 2, 3 para os três C2, fica de fora);
 * - g × u: pelo sinal de χ(i); ′ × ″: pelo sinal de χ(σh) (só nos grupos sem i).
 * Devolve a lista de problemas (vazia = os nomes seguem as regras). Grupos infinitos: não confere.
 */
export function problemasDeRotulo(t: TabelaDeCaracteres): string[] {
  if (t.ordem === null) return [];
  const prob: string[] = [];
  const cols = t.operacoes.map((o) => lerRotuloDeClasse(o));
  const col = (f: (r: RotuloDeClasse) => boolean) => cols.map((r, c) => (f(r) ? c : -1)).filter((c) => c >= 0);
  const nMaxC = Math.max(0, ...cols.filter((r) => r.letra === 'C').map((r) => r.n ?? 0));
  const poliedro = /^(T|O|I)/.test(t.grupo);
  const nD = /^D(\d+)d$/.exec(t.grupo);
  // nota VII (p. 99): nos D_nd de n par (D2d) e nos S_m com m múltiplo de 4, A/B se decide pelo S2n
  const mS = /^S(\d+)$/.exec(t.grupo);
  const ordemS2n = nD && Number(nD[1]) % 2 === 0 ? 2 * Number(nD[1]) : mS && Number(mS[1]) % 4 === 0 ? Number(mS[1]) : 0;
  const colPrincipal = ordemS2n
    ? col((r) => r.letra === 'S' && r.n === ordemS2n)
    : col((r) => r.letra === 'C' && r.n === nMaxC && r.linhas === 0 && nMaxC > 1);
  // C2 perpendicular ao principal: a coluna C2′ ou, nos D (D3, D3d, D5h…), a coluna "nC2" com n = ordem do principal
  const colC2perp = col((r) => r.letra === 'C' && r.n === 2 && (r.linhas === 1 || (t.grupo.startsWith('D') && nMaxC > 2 && r.coeficiente === nMaxC)));
  const colSigmaV = col((r) => r.letra === 'σ' && (r.tipo === 'v'));
  const colI = col((r) => r.letra === 'i');
  const colSh = col((r) => r.letra === 'σ' && r.tipo === 'h');
  const LETRA: Record<number, string> = { 2: 'E', 3: 'T', 4: 'G', 5: 'H' };
  const pularD2 = /^D2h?$/.test(t.grupo); // B1, B2, B3: um índice por C2, outra regra
  for (const ir of t.irreps) {
    if (!ir.caracteres.every((c) => typeof c === 'number')) continue; // linhas com cos φ (grupos infinitos)
    const chi = ir.caracteres as number[];
    const dim = chi[0];
    const nome = ir.nome;
    const letra = nome[0];
    if (dim === 1) {
      if (letra !== 'A' && letra !== 'B') prob.push(`${nome}: dimensão 1 tem de ser A ou B`);
      if (poliedro) {
        if (letra !== 'A') prob.push(`${nome}: nos poliedros, dimensão 1 é sempre A`);
      } else if (colPrincipal.length && !pularD2) {
        const sim = colPrincipal.every((c) => chi[c] > 0);
        if ((letra === 'A') !== sim) prob.push(`${nome}: χ no eixo principal = ${chi[colPrincipal[0]]}, então é ${sim ? 'A' : 'B'}`);
      }
      const sub = /^[AB]([12])/.exec(nome)?.[1];
      const ref = colC2perp.length ? colC2perp[0] : colSigmaV[0];
      if (sub && ref !== undefined && !poliedro && !pularD2) {
        const esperado = chi[ref] > 0 ? '1' : '2';
        if (sub !== esperado) prob.push(`${nome}: χ(${t.operacoes[ref]}) = ${chi[ref]}, então o índice é ${esperado}`);
      }
    } else if (letra !== LETRA[dim]) prob.push(`${nome}: dimensão ${dim} tem de ser ${LETRA[dim]}`);
    if (colI.length) {
      const g = chi[colI[0]] > 0;
      if (nome.includes('g') !== g || nome.includes('u') === g) prob.push(`${nome}: χ(i) = ${chi[colI[0]]}, então é ${g ? 'g' : 'u'}`);
    } else if (colSh.length) {
      const linha = chi[colSh[0]] > 0;
      const duas = nome.includes("''");
      if (linha === duas || (!duas && !nome.includes("'"))) prob.push(`${nome}: χ(σh) = ${chi[colSh[0]]}, então é ${linha ? '′' : '″'}`);
    }
  }
  return prob;
}

/**
 * Ortogonalidade (Miessler, p. 94–99): soma, coluna a coluna, de (tamanho da classe) × χᵢ × χⱼ.
 * Linhas diferentes somam 0; a mesma linha soma a ordem h. Só para grupos finitos e caracteres numéricos.
 */
export function produtoDeLinhas(t: TabelaDeCaracteres, i: number, j: number): { parcelas: number[]; soma: number } | null {
  if (!t.tamanho_das_classes || t.ordem === null) return null;
  const a = t.irreps[i].caracteres;
  const b = t.irreps[j].caracteres;
  if ([...a, ...b].some((v) => typeof v !== 'number')) return null;
  const parcelas = t.tamanho_das_classes.map((g, c) => g * (a[c] as number) * (b[c] as number));
  return { parcelas, soma: parcelas.reduce((s, v) => s + v, 0) };
}

/** Faixa de valores dos caracteres de um grupo (para a escala de cor divergente e a legenda). */
export function faixaDosCaracteres(t: TabelaDeCaracteres): { min: number; max: number } {
  const v = t.irreps.flatMap((r) => r.caracteres).filter((x): x is number => typeof x === 'number');
  return { min: Math.min(...v), max: Math.max(...v) };
}

// ============================================================
// 5. TABELA DE PRODUTO (operação depois de operação)
// ============================================================
export interface OperacaoNomeada {
  /** nome único na tela: E, C3, C3², σv(xz), σv(H1)… */
  nome: string;
  matriz: Matriz;
  op: Operacao;
  permutacao: number[];
}
/**
 * Dá um nome ÚNICO a cada operação do grupo (para as linhas e colunas da tabela de produto):
 * Cn^k pelo sentido do giro em torno do eixo principal (+z); σ pelo plano de coordenadas que ele é (xz, yz, xy)
 * ou, se não for um, pelo átomo que fica sobre o plano (σv(H1): o plano que passa pelo H1).
 */
export function operacoesNomeadas(m: Molecula): OperacaoNomeada[] | null {
  const ops = operacoesDoGrupo(m);
  if (!ops) return null;
  const nomes = rotulosDosAtomos(m);
  const c = centro(m);
  const rel = m.atomos.map((a) => [a.x - c[0], a.y - c[1], a.z - c[2]] as Vec);
  // Nome do plano: se TODOS os planos do grupo são planos de coordenadas (água: xz e yz), usa as coordenadas,
  // como a tabela do livro; senão, o átomo que fica sobre o plano e não fica sobre todos os outros (NH3: σv(H1)).
  const normais = ops.filter((o) => o.op.tipo === 'sigma').map((o) => o.op.normal!);
  const ehCoord = (nrm: Vec) => nrm.findIndex((v) => Math.abs(Math.abs(v) - 1) < 1e-6);
  const todosCoord = normais.every((n) => ehCoord(n) >= 0);
  const noPlano = (p: Vec, nrm: Vec) => Math.abs(p[0] * nrm[0] + p[1] * nrm[1] + p[2] * nrm[2]) < 1e-2;
  const nomePlano = (nrm: Vec) => {
    const k = ehCoord(nrm);
    if (todosCoord && k >= 0) return `(${['yz', 'xz', 'xy'][k]})`;
    const i = rel.findIndex((p, j) => noPlano(p, nrm) && !normais.every((q) => noPlano(rel[j], q)));
    return i >= 0 ? `(${nomes[i]})` : '';
  };
  const lista = ops.map((o) => {
    let nome: string;
    const t = o.op.tipo;
    if (t === 'E' || t === 'i') nome = t;
    else if (t === 'sigma') nome = `${nomeDoLivro(m, o.op)}${nomePlano(o.op.normal!)}`;
    else {
      // Cn^k / Sn^k: k pelo ângulo medido no sentido anti-horário em torno do eixo virado para +z (ou +x, +y)
      const e = o.op.eixo!;
      const ref = Math.abs(e[2]) > 1e-6 ? e[2] : Math.abs(e[0]) > 1e-6 ? e[0] : e[1];
      const n = o.op.n!;
      const k0 = o.op.k ?? 1;
      // (Sn com n ímpar já vem com o expoente ímpar do livro: não se troca o sentido)
      const k = ref < 0 && !(t === 'Sn' && n % 2 === 1) ? n - k0 : k0;
      const base = nomeDoLivro(m, o.op);
      // C2 sobre um eixo de coordenada que não é o principal: C2(x), como no cabeçalho do D2h (p. 630)
      const k3 = e.findIndex((v) => Math.abs(Math.abs(v) - 1) < 1e-6);
      const eixoTxt = n === 2 && k3 >= 0 && k3 !== 2 ? `(${'xyz'[k3]})` : '';
      nome = `${base}${sobrescrito(k)}${eixoTxt}`;
    }
    return { nome, matriz: o.matriz, op: o.op, permutacao: o.permutacao };
  });
  // nomes repetidos (ex.: dois C2′ no D2d): numerar
  const conta = new Map<string, number>();
  for (const o of lista) conta.set(o.nome, (conta.get(o.nome) ?? 0) + 1);
  const visto = new Map<string, number>();
  for (const o of lista) {
    if (conta.get(o.nome)! > 1) {
      const k = (visto.get(o.nome) ?? 0) + 1;
      visto.set(o.nome, k);
      o.nome = `${o.nome} #${k}`;
    }
  }
  // ordem da tela: E, rotações, i, impróprias, reflexões
  const peso: Record<TipoOperacao, number> = { E: 0, Cn: 1, i: 2, Sn: 3, sigma: 4 };
  return lista.sort((a, b) => peso[a.op.tipo] - peso[b.op.tipo] || a.nome.localeCompare(b.nome));
}

/**
 * Tabela de produto: produto[a][b] = índice da operação que equivale a "primeiro a da coluna b, depois a da linha a"
 * (convenção usada nesta tela, a mesma da âncora: lê-se da direita para a esquerda). −1 se não fechou (não deve acontecer).
 */
export function tabelaDeProduto(ops: OperacaoNomeada[]): number[][] {
  return ops.map((a) => ops.map((b) => ops.findIndex((o) => iguais(o.matriz, mult(a.matriz, b.matriz)))));
}

/** Nome da operação única equivalente à matriz (para conferir com o rótulo do livro). */
export const rotuloEquivalente = (M: Matriz) => operacaoDaMatriz(M).rotulo;
