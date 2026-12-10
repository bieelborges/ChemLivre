// ============================================================
// estrutura-atomica.ts — o MODELO PURO do módulo 1 (Estrutura atômica).
//
// Para que serve: guarda a química do módulo FORA DA TELA. A Tabela periódica
// viva e a Calculadora de Slater só LEEM estas funções; nenhuma regra é
// reimplementada nos componentes. Se a interface mudar, a química (e os testes)
// ficam iguais.
//
// O que tem aqui:
//  1. subniveis()        lê uma configuração ("[Ar] 4s2 3d10 4p1") e a expande;
//  2. gruposDeSlater()   arruma os subníveis nos grupos de Slater;
//  3. blindagemSlater()  calcula σ (a blindagem) e Z_ef = Z − σ, grupo a grupo;
//  4. zefClementi()      devolve o Z_ef de Clementi e Raimondi (1963), quando existe;
//  5. escalaDeCor() e tamanhoRelativo()  transformam números em cor e tamanho;
//  6. valorDe()          lê uma propriedade de um elemento e diz se há dado ou não.
//
// Analogia: a configuração é a "lista de chamada" dos elétrons; os grupos de
// Slater são as "fileiras" da sala; a blindagem é quanto cada fileira tapa a
// visão do professor (o núcleo) para o aluno que escolhemos.
//
// Nenhum número é inventado: os fatores 0,35 / 0,30 / 0,85 / 1,00 vêm de
// src/data/slater.json (Miessler, 5ª ed., p. 30–32), e as propriedades vêm de
// src/data/estrutura-atomica.json (CRC, Cordero, Bondi/Mantina), cada uma com fonte.
// ============================================================
import dados from '../data/estrutura-atomica.json';
import slater from '../data/slater.json';

// ---------- Tipos ----------
export type Letra = 's' | 'p' | 'd' | 'f';
export interface Subnivel {
  n: number;
  l: Letra;
  eletrons: number;
}
export interface Alvo {
  n: number;
  l: Letra;
}
/** Um grupo de Slater: (1s), (2s,2p), (3d)... com os subníveis ocupados que caem nele. */
export interface Grupo {
  /** nome do grupo como no livro: "1s", "2s,2p", "3d" */
  chave: string;
  n: number;
  tipo: 'sp' | 'd' | 'f';
  subniveis: Subnivel[];
  eletrons: number;
}
/** De onde vem o fator de um grupo, em relação ao elétron escolhido. */
export type Relacao = 'mesmo' | 'direita' | 'n-1' | 'n-2' | 'esquerda';
export interface Contribuicao {
  grupo: string;
  /** elétrons do grupo que contam (no grupo do alvo, todos menos o próprio alvo) */
  eletrons: number;
  fator: number;
  total: number;
  relacao: Relacao;
}
export interface Blindagem {
  sigma: number;
  contribuicoes: Contribuicao[];
  zef: number;
  Z: number;
}

/** Um elemento como está em src/data/estrutura-atomica.json (campos opcionais podem faltar). */
export interface Elemento {
  Z: number;
  simbolo: string;
  nome: string;
  grupo: number | null;
  periodo: number;
  bloco: Letra;
  configuracao: string;
  massa_atomica: number | null;
  raio_covalente_pm: number | null;
  raio_vdw_pm: number | null;
  ei1_eV: number | null;
  afinidade_eV: number | null;
  eletronegatividade_pauling: number | null;
  revisao: string;
  serie?: string;
  pendente?: string[];
  sem_dado?: Record<string, string>;
  afinidade_metodo?: string;
  raio_vdw_origem?: string;
  raio_vdw_alternativo_pm?: { valor: number; origem: string };
  raio_covalente_nota?: string;
  massa_nota?: string;
}

/** Os 86 elementos (Z = 1 a 86), na ordem de Z. */
export const ELEMENTOS = dados.elementos as unknown as Elemento[];
export const FONTES = dados.fontes as Record<string, string>;

export function porSimbolo(simbolo: string): Elemento | undefined {
  return ELEMENTOS.find((e) => e.simbolo === simbolo);
}
export function porZ(Z: number): Elemento | undefined {
  return ELEMENTOS.find((e) => e.Z === Z);
}

// ============================================================
// 1. CONFIGURAÇÃO ELETRÔNICA → lista de subníveis
// ============================================================
const LETRAS: Letra[] = ['s', 'p', 'd', 'f'];
/** Capacidade de cada subnível: 2(2l + 1) elétrons (Pauli). */
export const CAPACIDADE: Record<Letra, number> = { s: 2, p: 6, d: 10, f: 14 };
/** Cernes aceitos entre colchetes: os gases nobres (o elemento é lido do próprio arquivo de dados). */
const GASES_NOBRES = new Set(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn']);
const SOBRESCRITOS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Nome curto do subnível: {n: 3, l: 'd'} → "3d". */
export const nomeSubnivel = (s: { n: number; l: Letra }) => `${s.n}${s.l}`;

/** Ordem "natural" de escrita para o Slater: n crescente, e no mesmo n, s < p < d < f. */
const porNeL = (a: { n: number; l: Letra }, b: { n: number; l: Letra }) =>
  a.n - b.n || LETRAS.indexOf(a.l) - LETRAS.indexOf(b.l);

/**
 * Expande uma configuração eletrônica em subníveis.
 * Aceita a ordem de preenchimento do Miessler ("[Ar] 4s2 3d10 4p1") e a ordem por n ("[Ar] 3d10 4s2 4p1"):
 * o resultado é o mesmo, porque a lista sai sempre ordenada por n e depois por l.
 * Aceita expoente com algarismo comum ("3p5") ou sobrescrito ("3p⁵").
 * Lança erro (com explicação em português) para configuração impossível: 3d11, 2d1, subnível repetido...
 */
export function subniveis(configuracao: string): Subnivel[] {
  const mapa = new Map<string, Subnivel>();
  acumular(configuracao, mapa, new Set());
  return [...mapa.values()].sort(porNeL);
}

function acumular(configuracao: string, mapa: Map<string, Subnivel>, cernesVistos: Set<string>) {
  // troca sobrescritos por algarismos: "3p⁵" → "3p5"
  const texto = configuracao.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => String(SOBRESCRITOS.indexOf(c)));
  for (const termo of texto.trim().split(/\s+/).filter(Boolean)) {
    // um cerne de gás nobre: "[Ne]" vira a configuração do neônio
    const cerne = termo.match(/^\[([A-Z][a-z]?)\]$/);
    if (cerne) {
      const simbolo = cerne[1];
      const gas = porSimbolo(simbolo);
      if (!GASES_NOBRES.has(simbolo) || !gas) throw new Error(`Cerne "[${simbolo}]" não é de gás nobre.`);
      if (cernesVistos.has(simbolo)) throw new Error(`Cerne "[${simbolo}]" repetido.`);
      acumular(gas.configuracao, mapa, new Set([...cernesVistos, simbolo]));
      continue;
    }
    const m = termo.match(/^(\d)([spdf])(\d{1,2})$/);
    if (!m) throw new Error(`Termo "${termo}" não é um subnível (exemplo de formato: 3p5).`);
    const n = Number(m[1]);
    const l = m[2] as Letra;
    const eletrons = Number(m[3]);
    // l só pode ir de 0 a n − 1: não existe 1p nem 2d
    if (LETRAS.indexOf(l) > n - 1) throw new Error(`O subnível ${n}${l} não existe (l precisa ser menor que n).`);
    if (eletrons < 1 || eletrons > CAPACIDADE[l]) {
      throw new Error(`${n}${l} comporta de 1 a ${CAPACIDADE[l]} elétrons (Pauli); veio ${eletrons}.`);
    }
    const chave = `${n}${l}`;
    if (mapa.has(chave)) throw new Error(`O subnível ${chave} aparece duas vezes (talvez já esteja dentro do cerne).`);
    mapa.set(chave, { n, l, eletrons });
  }
}

/** Total de elétrons de uma lista de subníveis (no átomo neutro, é o Z). */
export const totalDeEletrons = (subs: Subnivel[]) => subs.reduce((t, s) => t + s.eletrons, 0);

/** Configuração escrita com sobrescritos, para a tela: "[Ne] 3s2 3p5" → "[Ne] 3s² 3p⁵". */
export const comSobrescritos = (configuracao: string) =>
  configuracao.replace(/([spdf])(\d{1,2})/g, (_, l, k: string) => l + k.replace(/\d/g, (d) => SOBRESCRITOS[Number(d)]));

// ============================================================
// 2. GRUPOS DE SLATER
// ============================================================
/**
 * Ordem dos grupos de Slater. Até (5d) é a lista do Miessler (p. 30, em slater.json).
 * O livro termina em "(5d) (e assim por diante)"; a continuação (5f), (6s,6p), (6d), (7s,7p) é EXTENSÃO NOSSA,
 * sem página, seguindo o mesmo padrão. Atenção: os elementos do 6º período (Cs a Rn) já usam o grupo (6s,6p).
 */
export const EXTENSAO_SLATER = ['5f', '6s,6p', '6d', '7s,7p'];
export const ORDEM_SLATER: string[] = [...slater.grupos.ordem, ...EXTENSAO_SLATER];

/** Arruma os subníveis ocupados nos grupos de Slater, na ordem da lista. */
export function gruposDeSlater(subs: Subnivel[]): Grupo[] {
  const grupos: Grupo[] = [];
  const usados = new Set<string>();
  for (const chave of ORDEM_SLATER) {
    const partes = chave.split(',');
    const dentro = subs.filter((s) => partes.includes(nomeSubnivel(s)));
    if (dentro.length === 0) continue;
    dentro.forEach((s) => usados.add(nomeSubnivel(s)));
    const letra = dentro[0].l;
    grupos.push({
      chave,
      n: dentro[0].n,
      tipo: letra === 'd' ? 'd' : letra === 'f' ? 'f' : 'sp',
      subniveis: dentro,
      eletrons: totalDeEletrons(dentro),
    });
  }
  const fora = subs.filter((s) => !usados.has(nomeSubnivel(s)));
  if (fora.length) throw new Error(`Subnível fora da lista de Slater: ${fora.map(nomeSubnivel).join(', ')}.`);
  return grupos;
}

/** Monta um Grupo a partir de uma lista de subníveis escolhida à mão (usada pela Calculadora e pelos testes). */
export function grupoDe(subs: Subnivel[]): Grupo {
  const letras = new Set(subs.map((s) => s.l));
  return {
    chave: subs.map(nomeSubnivel).join(','),
    n: Math.min(...subs.map((s) => s.n)),
    tipo: letras.has('d') ? 'd' : letras.has('f') ? 'f' : 'sp',
    subniveis: subs,
    eletrons: totalDeEletrons(subs),
  };
}

// ============================================================
// 3. BLINDAGEM (σ) E Z_ef PELAS REGRAS DE SLATER
// ============================================================
// Os fatores, lidos do arquivo de dados (Miessler, p. 30 e 32).
const F = slater.contribuicoes;
export const FATOR = {
  mesmo: F.alvo_ns_np.mesmo_grupo, // 0,35
  mesmo1s: F.alvo_ns_np.mesmo_grupo_alvo_1s, // 0,30
  nMenos1: F.alvo_ns_np.grupo_n_menos_1, // 0,85
  nMenos2: F.alvo_ns_np.grupos_n_menos_2_ou_menores, // 1,00
  direita: F.alvo_ns_np.grupos_a_direita, // 0
  esquerdaDF: F.alvo_nd_nf.grupos_a_esquerda, // 1,00
} as const;

// Arredonda para 2 casas: os fatores são múltiplos de 0,05, e assim 0,1 + 0,2 não vira 0,30000000000000004.
const duasCasas = (x: number) => Math.round(x * 100) / 100;

/**
 * Blindagem de Slater sentida por UM elétron do subnível `alvo`.
 * Z: carga do núcleo. Se não for dado, vale o número de elétrons (átomo neutro); para íons, passe o Z do elemento.
 */
export function blindagemSlater(subs: Subnivel[], alvo: Alvo, Z?: number): Blindagem {
  return blindagemComGrupos(gruposDeSlater(subs), alvo, Z ?? totalDeEletrons(subs));
}

/**
 * O cálculo em si, a partir de grupos JÁ FORMADOS. Fica separado para que os testes (e a Calculadora)
 * mostrem o que acontece quando o agrupamento está errado: o número muda, e o teste precisa reprovar.
 */
export function blindagemComGrupos(grupos: Grupo[], alvo: Alvo, Z: number): Blindagem {
  const nomeAlvo = nomeSubnivel(alvo);
  const i = grupos.findIndex((g) => g.subniveis.some((s) => nomeSubnivel(s) === nomeAlvo && s.eletrons > 0));
  if (i < 0) throw new Error(`Não há elétron em ${nomeAlvo} nesta configuração.`);
  const alvoSP = alvo.l === 's' || alvo.l === 'p';

  const contribuicoes: Contribuicao[] = grupos.map((g, j) => {
    let eletrons = g.eletrons;
    let fator: number;
    let relacao: Relacao;
    if (j === i) {
      // Regra 3a (e 4a): o próprio elétron não se blinda; os outros do mesmo grupo dão 0,35 (0,30 no 1s).
      eletrons = g.eletrons - 1;
      fator = nomeAlvo === '1s' ? FATOR.mesmo1s : FATOR.mesmo;
      relacao = 'mesmo';
    } else if (j > i) {
      // Regra 2: quem está à DIREITA na lista não blinda.
      fator = FATOR.direita;
      relacao = 'direita';
    } else if (alvoSP) {
      // Regras 3b e 3c: para ns/np, a camada n − 1 dá 0,85; n − 2 ou menos dá 1,00.
      if (g.n === alvo.n - 1) {
        fator = FATOR.nMenos1;
        relacao = 'n-1';
      } else if (g.n <= alvo.n - 2) {
        fator = FATOR.nMenos2;
        relacao = 'n-2';
      } else {
        throw new Error(`Grupo (${g.chave}) à esquerda com n ≥ ${alvo.n}: o agrupamento não segue a ordem de Slater.`);
      }
    } else {
      // Regra 4b: para nd/nf, tudo o que está à esquerda dá 1,00.
      fator = FATOR.esquerdaDF;
      relacao = 'esquerda';
    }
    return { grupo: g.chave, eletrons, fator, total: duasCasas(eletrons * fator), relacao };
  });
  const sigma = duasCasas(contribuicoes.reduce((t, c) => t + c.total, 0));
  return { sigma, contribuicoes, zef: duasCasas(Z - sigma), Z };
}

/** Fatores entre os quais o aluno escolhe na Calculadora (o 0,30 só aparece quando o alvo é 1s). */
export function fatoresPossiveis(alvo: Alvo): number[] {
  const base = [FATOR.direita, FATOR.mesmo, FATOR.nMenos1, FATOR.nMenos2];
  return nomeSubnivel(alvo) === '1s' ? [FATOR.direita, FATOR.mesmo1s, FATOR.mesmo, FATOR.nMenos1, FATOR.nMenos2] : base;
}

/** O elétron "mais externo": maior n; no mesmo n, maior l (Ga → 4p; Ni → 4s; Pd → 4d; Ce → 6s). */
export function alvoMaisExterno(subs: Subnivel[]): Alvo {
  const nMax = Math.max(...subs.map((s) => s.n));
  const doN = subs.filter((s) => s.n === nMax).sort(porNeL);
  const ultimo = doN[doN.length - 1];
  return { n: ultimo.n, l: ultimo.l };
}

/** Z_ef de Slater do elétron mais externo de um elemento (é a "propriedade Z_ef" da tabela). */
export function zefDoElemento(el: Elemento): { alvo: Alvo; zef: number } {
  const subs = subniveis(el.configuracao);
  const alvo = alvoMaisExterno(subs);
  return { alvo, zef: blindagemSlater(subs, alvo, el.Z).zef };
}

/** Por que um grupo recebe o fator que recebe (texto da tela, com a página do livro). */
export function explicarFator(relacao: Relacao, alvo: Alvo): string {
  const a = nomeSubnivel(alvo);
  switch (relacao) {
    case 'mesmo':
      return a === '1s'
        ? 'Mesmo grupo do elétron escolhido, no 1s: o outro elétron blinda 0,30 (Miessler, p. 30).'
        : 'Mesmo grupo do elétron escolhido: cada um dos OUTROS elétrons blinda 0,35; o próprio elétron não conta (Miessler, p. 30).';
    case 'direita':
      return 'Grupo à direita na ordem de Slater: não blinda nada, fator 0 (Miessler, p. 30).';
    case 'n-1':
      return `Para um elétron ${a}, a camada n − 1 (n = ${alvo.n - 1}, inclusive d e f) blinda 0,85 por elétron (Miessler, p. 32).`;
    case 'n-2':
      return `Para um elétron ${a}, as camadas n − 2 ou mais internas blindam por inteiro: 1,00 por elétron (Miessler, p. 32).`;
    case 'esquerda':
      return `Para um elétron d ou f, todo grupo à esquerda blinda 1,00 por elétron, seja qual for o n (Miessler, p. 32).`;
  }
}

/**
 * Confere um agrupamento feito pelo aluno (lista de grupos, cada um com os nomes dos subníveis).
 * Devolve se está certo e, se não, o PORQUÊ (o erro também se ensina).
 */
export function conferirAgrupamento(subs: Subnivel[], gruposDoAluno: string[][]): { certo: boolean; problemas: string[] } {
  const certos = gruposDeSlater(subs).map((g) => g.subniveis.map(nomeSubnivel).join(','));
  const doAluno = gruposDoAluno.map((g) => g.join(','));
  const certo = certos.length === doAluno.length && certos.every((c, k) => c === doAluno[k]);
  if (certo) return { certo, problemas: [] };

  const problemas = new Set<string>();
  const ler = (nome: string) => ({ n: Number(nome[0]), l: nome[1] as Letra });
  for (const g of gruposDoAluno) {
    const s = g.map(ler);
    const ns = new Set(s.map((x) => x.n));
    const temDF = s.find((x) => x.l === 'd' || x.l === 'f');
    if (temDF && s.length > 1) {
      problemas.add(`${nomeSubnivel(temDF)} forma um grupo só dele: Slater separa d e f de s e p, porque esses elétrons chegam menos perto do núcleo (Miessler, p. 30 e 33).`);
    }
    if (ns.size > 1 && !temDF) problemas.add('Cada grupo de Slater tem um só número quântico principal n: não junte camadas diferentes (Miessler, p. 30).');
  }
  // ns e np do mesmo n separados
  for (const s of subs.filter((x) => x.l === 's')) {
    const p = subs.find((x) => x.n === s.n && x.l === 'p');
    if (!p) continue;
    const gS = gruposDoAluno.findIndex((g) => g.includes(nomeSubnivel(s)));
    const gP = gruposDoAluno.findIndex((g) => g.includes(nomeSubnivel(p)));
    if (gS !== gP) problemas.add(`${s.n}s e ${s.n}p ficam no MESMO grupo, (${s.n}s,${s.n}p): Slater os trata juntos (Miessler, p. 30).`);
  }
  if (problemas.size === 0) problemas.add('A ordem ou a divisão dos grupos não confere com a lista de Slater (Miessler, p. 30).');
  return { certo, problemas: [...problemas] };
}

// ============================================================
// 4. CLEMENTI E RAIMONDI (1963): o Z_ef "de computador", para comparar
// ============================================================
type LinhaClementi = { Z: number } & Record<string, number>;
const CLEMENTI = slater.clementi_raimondi.elementos as LinhaClementi[];
/** Maior Z com dado de Clementi–Raimondi (1963). Z = 37 a 86 estão no artigo de 1967 (pendente). */
export const Z_MAX_CLEMENTI = Math.max(...CLEMENTI.map((c) => c.Z));

/** Z_ef de Clementi–Raimondi para o subnível; null se não há dado (Z > 36 ou subnível vazio). */
export function zefClementi(Z: number, alvo: Alvo): number | null {
  const linha = CLEMENTI.find((c) => c.Z === Z);
  const v = linha?.[nomeSubnivel(alvo)];
  return typeof v === 'number' ? v : null;
}

// ============================================================
// 5. NÚMEROS → COR E TAMANHO (para a Tabela periódica viva)
// ============================================================
// As cores são MISTURAS de tokens da marca (color-mix em sRGB): a cor da área (var(--area), definida por
// data-area) misturada à superfície. O texto em cima é SEMPRE var(--texto).
// Por que a porcentagem muda com o tema: no tema escuro, a cor da área é clara; acima de ~52% de mistura o
// texto claro deixa de ter contraste 4,5:1 (com a cor de Sólidos, já acima de ~47%), e nenhum texto (claro ou escuro) passa nessa faixa do meio.
// Então cada tema tem a sua escada de porcentagens; o componente escolhe a do tema pelo CSS
// (variáveis --escala-k), e o teste estrutura-atomica.test.ts confere o contraste nos dois temas,
// com as cores reais do tokens.css, para TODAS as cores de área (a tabela é reaproveitada nos módulos 8, 14 e 15).
export const CLASSES_SEQUENCIAIS = 6;
/** Porcentagem da cor da área em cada classe (0 = mais fraca), por tema. */
// Contraste ampliado (pedido do Gabriel, 09/12/2026): as 5 primeiras classes usam texto escuro (var(--texto)) e a ÚLTIMA vai a
// 100% da cor da área com o texto INVERTIDO (var(--superficie)). Medido com as cores reais do tokens.css: o texto normal só passa
// até 72% (claro) e 48% (escuro); o texto invertido passa de 88% (claro) e 74% (escuro) em diante. Daí o "salto" no fim da escada.
export const MISTURA_SEQUENCIAL = { claro: [3, 16, 32, 50, 72, 100], escuro: [3, 12, 24, 36, 48, 100] } as const;
/** Divergente: 3 classes para cada lado do centro (centro = superfície). */
export const MISTURA_DIVERGENTE = { claro: [100, 72, 36, 0, 36, 72, 100], escuro: [100, 48, 24, 0, 24, 48, 100] } as const;
/** Texto sobre a classe mais forte (fundo = cor da área pura): o inverso do texto comum, que é a superfície do tema. */
export const TEXTO_INVERTIDO = 'var(--superficie)';
export const COR_SEQUENCIAL = '--area';
export const COR_BAIXA_DIVERGENTE = '--elementos';
export const COR_ALTA_DIVERGENTE = '--destaque-texto';
export const FUNDO_SEM_DADO = 'var(--fundo)';

/**
 * Variáveis CSS com as porcentagens dos dois temas (para pôr no style do componente):
 * "--escala-claro-0: 6%; ... --escala-escuro-5: 50%; ...". O CSS do componente liga --escala-k à do tema.
 */
export function variaveisDaEscala(): string {
  const linhas: string[] = [];
  for (const tema of ['claro', 'escuro'] as const) {
    MISTURA_SEQUENCIAL[tema].forEach((p, k) => linhas.push(`--escala-${tema}-${k}: ${p}%`));
    MISTURA_DIVERGENTE[tema].forEach((p, k) => linhas.push(`--escala-div-${tema}-${k}: ${p}%`));
  }
  return linhas.join('; ');
}

export interface Celula {
  /** classe da escala (null = sem dado) */
  classe: number | null;
  fundo: string;
  texto: string;
}
export interface FaixaDaLegenda {
  de: number;
  ate: number;
  fundo: string;
  texto: string;
}

function corDaClasse(classe: number, tipo: 'sequencial' | 'divergente'): { fundo: string; texto: string } {
  if (tipo === 'sequencial') {
    const ultima = classe === CLASSES_SEQUENCIAIS - 1;
    return { fundo: `color-mix(in srgb, var(${COR_SEQUENCIAL}) var(--escala-${classe}), var(--superficie))`, texto: ultima ? TEXTO_INVERTIDO : 'var(--texto)' };
  }
  if (classe === 3) return { fundo: 'var(--superficie)', texto: 'var(--texto)' };
  const cor = classe < 3 ? COR_BAIXA_DIVERGENTE : COR_ALTA_DIVERGENTE;
  const extremo = classe === 0 || classe === 6;
  return { fundo: `color-mix(in srgb, var(${cor}) var(--escala-div-${classe}), var(--superficie))`, texto: extremo ? TEXTO_INVERTIDO : 'var(--texto)' };
}

/** Limites (mínimo e máximo) dos valores que existem; null quando nenhum existe. */
function limites(valores: (number | null)[]): { min: number; max: number } | null {
  const v = valores.filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
  return v.length ? { min: Math.min(...v), max: Math.max(...v) } : null;
}

/** Em que classe cai cada valor (faixas de mesma largura entre o mínimo e o máximo). */
function classeDe(v: number, lim: { min: number; max: number }, tipo: 'sequencial' | 'divergente', centro: number): number {
  if (tipo === 'sequencial') {
    if (lim.max === lim.min) return 0;
    const t = (v - lim.min) / (lim.max - lim.min);
    return Math.min(CLASSES_SEQUENCIAIS - 1, Math.floor(t * CLASSES_SEQUENCIAIS));
  }
  // divergente: a distância ao centro, em 3 faixas para cada lado
  const alcance = Math.max(lim.max - centro, centro - lim.min) || 1;
  const t = (v - centro) / alcance; // −1 a 1
  const passo = Math.min(3, Math.floor(Math.abs(t) * 3 + 0.5));
  return 3 + Math.sign(t) * passo;
}

/** Cor de fundo e de texto de cada valor; null (sem dado) nunca vira zero: recebe o fundo neutro. */
export function celulasDeEscala(
  valores: (number | null)[],
  tipo: 'sequencial' | 'divergente',
  opcoes: { centro?: number } = {},
): Celula[] {
  const lim = limites(valores);
  const centro = opcoes.centro ?? (lim ? (lim.min + lim.max) / 2 : 0);
  return valores.map((v) => {
    if (v === null || !lim || !Number.isFinite(v)) return { classe: null, fundo: FUNDO_SEM_DADO, texto: 'var(--texto-secundario)' };
    const classe = classeDe(v, lim, tipo, centro);
    return { classe, ...corDaClasse(classe, tipo) };
  });
}

/** Só as cores de fundo (assinatura do contrato). */
export function escalaDeCor(valores: (number | null)[], tipo: 'sequencial' | 'divergente'): string[] {
  return celulasDeEscala(valores, tipo).map((c) => c.fundo);
}

/** Faixas da legenda (sequencial): de quanto a quanto vai cada cor. */
export function legendaDaEscala(valores: (number | null)[]): FaixaDaLegenda[] {
  const lim = limites(valores);
  if (!lim) return [];
  const largura = (lim.max - lim.min) / CLASSES_SEQUENCIAIS;
  return MISTURA_SEQUENCIAL.claro.map((_, k) => ({
    de: lim.min + k * largura,
    ate: lim.min + (k + 1) * largura,
    ...corDaClasse(k, 'sequencial'),
  }));
}

/**
 * Tamanho relativo (0 a 1) de cada raio em relação ao maior. O raio é um comprimento, então o DIÂMETRO
 * do desenho é proporcional a ele (não a área), para não exagerar as diferenças. null continua null.
 */
export function tamanhoRelativo(raios: (number | null)[]): (number | null)[] {
  const lim = limites(raios);
  return raios.map((r) => (r === null || !lim || lim.max <= 0 ? null : r / lim.max));
}

/** Tamanho mínimo do cartão (fração da casa cheia). Bem pequeno de propósito: a diferença precisa saltar aos olhos (1 para 5). */
export const TAMANHO_MINIMO_DA_CASA = 0.2;
/**
 * Tamanho do CARTÃO de cada elemento (de TAMANHO_MINIMO_DA_CASA a 1, em fração da casa), para QUALQUER propriedade:
 * o menor valor vira o cartão menor e o maior vira o cartão cheio, com escala linear entre os dois (null continua null).
 * É uma escala de comparação, não uma medida física: o valor real está na ficha. (Para o raio "em escala" use tamanhoRelativo.)
 */
export function tamanhoDaCasa(valores: (number | null)[]): (number | null)[] {
  const lim = limites(valores);
  return valores.map((v) => {
    if (v === null || !lim || !Number.isFinite(v)) return null;
    if (lim.max === lim.min) return 1;
    return TAMANHO_MINIMO_DA_CASA + (1 - TAMANHO_MINIMO_DA_CASA) * ((v - lim.min) / (lim.max - lim.min));
  });
}

// ============================================================
// 6. PROPRIEDADES DA TABELA: valor, unidade, fonte, "sem dado"
// ============================================================
export type Propriedade = 'raio' | 'ei' | 'afinidade' | 'eletronegatividade' | 'zef';
export type TipoDeRaio = 'covalente' | 'vdw';

export const PROPRIEDADES: Record<Propriedade, { rotulo: string; curto: string; unidade: string; casas: number }> = {
  raio: { rotulo: 'Raio atômico', curto: 'Raio', unidade: 'pm', casas: 0 },
  ei: { rotulo: '1ª energia de ionização', curto: 'EI₁', unidade: 'eV', casas: 2 },
  afinidade: { rotulo: 'Afinidade eletrônica', curto: 'AE', unidade: 'eV', casas: 2 },
  eletronegatividade: { rotulo: 'Eletronegatividade (Pauling)', curto: 'χ', unidade: '', casas: 2 },
  // curto: "_" marca o subscrito ("Z_ef" → Z com "ef" embaixo); as telas desenham assim (textoComSubscrito)
  zef: { rotulo: 'Carga nuclear efetiva do elétron mais externo (Slater)', curto: 'Z_ef', unidade: '', casas: 2 },
};

/** Divide "Z_ef" em pedaços para desenhar o subscrito: [{ t: 'Z' }, { t: 'ef', sub: true }]. Texto sem "_" volta inteiro. */
export function textoComSubscrito(texto: string): { t: string; sub?: boolean }[] {
  return texto.split(/_([A-Za-z0-9]+)/).map((t, i) => (i % 2 ? { t, sub: true } : { t })).filter((p) => p.t !== '');
}

/**
 * true quando o cálculo de Slater do elemento usa a CONTINUAÇÃO NOSSA da lista de grupos (5f, (6s,6p), 6d, (7s,7p)):
 * o Miessler para em "(5d) e assim por diante" (p. 30). Na prática, Cs a Rn (Z 55–86). Achado 19 da revisão.
 */
export function usaExtensaoSlater(el: Elemento): boolean {
  return gruposDeSlater(subniveis(el.configuracao)).some((g) => EXTENSAO_SLATER.includes(g.chave));
}

const CAMPO: Record<Exclude<Propriedade, 'raio' | 'zef'>, keyof Elemento> = {
  ei: 'ei1_eV',
  afinidade: 'afinidade_eV',
  eletronegatividade: 'eletronegatividade_pauling',
};
const campoDe = (p: Propriedade, raio: TipoDeRaio): keyof Elemento | null =>
  p === 'zef' ? null : p === 'raio' ? (raio === 'vdw' ? 'raio_vdw_pm' : 'raio_covalente_pm') : CAMPO[p];

export interface Leitura {
  valor: number | null;
  /** ok = há valor; pendente = falta achar a fonte; sem_dado = a fonte diz que não há valor */
  estado: 'ok' | 'pendente' | 'sem_dado';
  /** por que não há valor, ou de onde ele veio (ex.: "Mantina 2009", "calculado, não medido") */
  nota?: string;
}

/** Lê uma propriedade de um elemento, sem nunca transformar "sem dado" em zero. */
export function valorDe(el: Elemento, p: Propriedade, raio: TipoDeRaio = 'covalente'): Leitura {
  if (p === 'zef') {
    const { alvo, zef } = zefDoElemento(el);
    const extensao = usaExtensaoSlater(el)
      ? '; atenção: usa uma continuação NOSSA dos grupos de Slater (o livro para em "(5d) e assim por diante", Miessler, p. 30)'
      : '';
    return { valor: zef, estado: 'ok', nota: `elétron ${nomeSubnivel(alvo)}, calculado pelas regras de Slater${extensao}` };
  }
  const campo = campoDe(p, raio)!;
  const v = el[campo];
  if (typeof v === 'number') {
    let nota: string | undefined;
    if (campo === 'raio_vdw_pm') nota = el.raio_vdw_origem;
    if (campo === 'raio_covalente_pm') nota = el.raio_covalente_nota;
    if (campo === 'afinidade_eV' && el.afinidade_metodo === 'calc') nota = 'valor calculado, não medido (CRC)';
    return { valor: v, estado: 'ok', nota };
  }
  const motivo = el.sem_dado?.[campo as string];
  if (motivo) return { valor: null, estado: 'sem_dado', nota: motivo };
  return { valor: null, estado: 'pendente', nota: 'sem dado nas fontes consultadas (pendente)' };
}

/** Fonte da propriedade, para mostrar na tela (vem do arquivo de dados). */
export function fonteDe(p: Propriedade, raio: TipoDeRaio = 'covalente'): string {
  if (p === 'zef') return slater.fonte;
  return FONTES[campoDe(p, raio) as string];
}

/** Número com vírgula decimal e sinal de menos tipográfico, como pede o guia da marca. */
export function formatar(v: number, casas: number): string {
  return v.toFixed(casas).replace('.', ',').replace('-', '−');
}

// ============================================================
// 7. POSIÇÃO NA TABELA (grupo × período; lantanídeos numa fileira à parte)
// ============================================================
/** Primeira coluna (grupo) da fileira dos lantanídeos: Ce (Z = 58) fica sob o grupo 4, Lu sob o 17. */
export const COLUNA_INICIAL_LANTANIDEOS = 4;
/** Fileira dos lantanídeos: depois dos 6 períodos e de uma fileira vazia de respiro. */
export const LINHA_LANTANIDEOS = 8;

/** Coluna (1–18) e linha (1–6, ou 8 para os lantanídeos) do elemento na tabela. */
export function posicaoNaTabela(el: Elemento): { coluna: number; linha: number } {
  if (el.grupo === null) return { coluna: COLUNA_INICIAL_LANTANIDEOS + (el.Z - 58), linha: LINHA_LANTANIDEOS };
  return { coluna: el.grupo, linha: el.periodo };
}

/**
 * Vizinho na direção da seta, para navegar pelo teclado: o mais próximo na mesma linha (← →) ou na mesma
 * coluna (↑ ↓); devolve o próprio Z quando não há para onde ir.
 */
export function vizinhoNaTabela(Z: number, direcao: 'esquerda' | 'direita' | 'cima' | 'baixo', lista = ELEMENTOS): number {
  const atual = lista.find((e) => e.Z === Z);
  if (!atual) return Z;
  const p = posicaoNaTabela(atual);
  const [dx, dy] = { esquerda: [-1, 0], direita: [1, 0], cima: [0, -1], baixo: [0, 1] }[direcao];
  let melhor: { Z: number; custo: number } | null = null;
  for (const e of lista) {
    if (e.Z === Z) continue;
    const q = posicaoNaTabela(e);
    const ao = dx !== 0 ? (q.coluna - p.coluna) * dx : (q.linha - p.linha) * dy; // distância na direção
    const lado = dx !== 0 ? Math.abs(q.linha - p.linha) : Math.abs(q.coluna - p.coluna); // desvio para o lado
    if (ao <= 0) continue;
    // só anda na mesma linha (←/→) ou na mesma coluna (↑/↓); se não há elemento ali, fica onde está
    if (lado !== 0) continue;
    const custo = ao;
    if (!melhor || custo < melhor.custo) melhor = { Z: e.Z, custo };
  }
  return melhor?.Z ?? Z;
}
