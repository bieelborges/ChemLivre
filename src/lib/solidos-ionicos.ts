// ============================================================
// solidos-ionicos.ts — o MODELO PURO do módulo 6 (Sólidos iônicos e teoria de bandas).
// Aqui mora toda a "química" das figuras; as telas (src/components/solidos-ionicos/) só LEEM estas funções:
//   1. contagemNaCelula: quanto de cada íon pertence à célula (vértice ⅛, aresta ¼, face ½, interior 1) e a fórmula;
//   2. cicloBornHaber: as etapas do ciclo em ordem, a energia acumulada e o fechamento com o U do CRC;
//   3. bandasDeHuckel: os níveis de uma cadeia de N átomos (Hückel) que se juntam numa banda de largura → 4|β|;
//   4. classeDoSolido / classePelaLacuna: condutor, semicondutor... só com lacunas que têm fonte;
//   5. redeComDefeito: um retículo 2D com defeito de Schottky ou de Frenkel (para o desenho e para conferir a carga).
// Sem DOM e sem Svelte. Dados em src/data/solidos-ionicos.json (cada número tem fonte e página).
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 7; página impressa = PDF − 15.
// Termoquímica: CRC Handbook (texto local, © 2000), seções 5, 10 e 12 (ver docs/fontes/solidos-ionicos.md).
//
// Analogia da contagem: a célula unitária é um apartamento num prédio de apartamentos iguais. O íon do vértice é
// uma coluna que fica no encontro de 8 apartamentos: cada um "paga" só ⅛ dela. O da aresta é dividido por 4,
// o da face (uma parede) por 2, e o do interior é só daquele apartamento.
// ============================================================
import dados from '../data/solidos-ionicos.json';

// ---------- tipos ----------
export type TipoPosicao = 'vertice' | 'aresta' | 'face' | 'interior';

export interface Posicao {
  xyz: number[];
  xyz_frac: string[];
  tipo: TipoPosicao;
}
export interface IonDaCelula {
  id: string;
  simbolo: string;
  carga: number;
  nc: number;
  posicoes: Posicao[];
  n_na_celula: string;
  raio_pm?: number;
  fonte_raio?: string;
}
export interface EstruturaCelula {
  id: string;
  nome: string;
  sistema: string;
  z: number;
  formula_na_celula: string;
  ions: IonDaCelula[];
  fonte: string;
}

/** Só as estruturas que trazem as posições dos íons (NaCl, CsCl, ZnS blenda, CaF₂); wurtzita e rutilo ficam no texto. */
export const ESTRUTURAS = (dados.estruturas as unknown[]).filter(
  (e): e is EstruturaCelula => Array.isArray((e as EstruturaCelula).ions),
);
export const estrutura = (id: string) => ESTRUTURAS.find((e) => e.id === id);

// ---------- 1. Contagem na célula ----------

/**
 * Fração de um íon que pertence a UMA célula, conforme o lugar em que ele está.
 * Vértice: dividido por 8 células; aresta: por 4; face: por 2; interior: só desta (Miessler, 5ª ed., 7.1, p. 219–220).
 */
export const FRACAO: Readonly<Record<TipoPosicao, number>> = { vertice: 1 / 8, aresta: 1 / 4, face: 1 / 2, interior: 1 };
/** A mesma fração escrita para a tela. */
export const FRACAO_TEXTO: Readonly<Record<TipoPosicao, string>> = { vertice: '⅛', aresta: '¼', face: '½', interior: '1' };
/** Quantas células dividem um íon em cada lugar (o "porquê" da fração). */
export const CELULAS_QUE_DIVIDEM: Readonly<Record<TipoPosicao, number>> = { vertice: 8, aresta: 4, face: 2, interior: 1 };
export const NOME_DO_TIPO: Readonly<Record<TipoPosicao, string>> = { vertice: 'vértice', aresta: 'aresta', face: 'face', interior: 'interior' };
export const TIPOS: readonly TipoPosicao[] = ['vertice', 'aresta', 'face', 'interior'];
/** O lugar com a preposição certa, para as frases da tela ("no vértice", "na aresta"). */
export const NO_LUGAR: Readonly<Record<TipoPosicao, string>> = { vertice: 'no vértice', aresta: 'na aresta', face: 'na face', interior: 'no interior' };

/**
 * O tipo de lugar sai da própria coordenada: conte quantas coordenadas estão na borda da célula (0 ou 1).
 * 3 na borda = vértice; 2 = aresta; 1 = face; nenhuma = interior. Serve para conferir o "tipo" escrito no JSON.
 */
export function tipoPelaPosicao(xyz: readonly number[]): TipoPosicao {
  const naBorda = xyz.filter((c) => Math.abs(c) < 1e-9 || Math.abs(c - 1) < 1e-9).length;
  return (['interior', 'face', 'aresta', 'vertice'] as const)[naBorda];
}

export interface ParcelaDaContagem {
  tipo: TipoPosicao;
  /** quantos íons desse tipo de lugar aparecem desenhados na célula */
  quantos: number;
  fracao: number;
  /** quantos × fração */
  soma: number;
}
export interface ContagemDoIon {
  id: string;
  simbolo: string;
  elemento: string;
  carga: number;
  parcelas: ParcelaDaContagem[];
  /** íons que pertencem de fato à célula */
  total: number;
}
export interface ResultadoContagem {
  estrutura: string;
  ions: ContagemDoIon[];
  /** fórmula da célula inteira, ex.: "Na₄Cl₄" */
  formulaDaCelula: string;
  /** fórmula mínima, ex.: "NaCl", "CaF₂" */
  formulaMinima: string;
  /** Z = fórmulas mínimas por célula */
  z: number;
  /** soma das cargas da célula (tem de dar zero) */
  cargaTotal: number;
}

const SUBSCRITO = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number) => (n === 1 ? '' : String(n).replace(/\d/g, (d) => SUBSCRITO[Number(d)]));
const mdc = (a: number, b: number): number => (b === 0 ? a : mdc(b, a % b));
/** "Na+" → "Na", "Zn2+" → "Zn", "S2-" → "S" */
export const elementoDo = (idIon: string) => /^[A-Z][a-z]?/.exec(idIon)?.[0] ?? idIon;

/**
 * Conta os íons de uma célula unitária a partir das posições do JSON (`ions[].posicoes[].tipo`).
 * `fracoes` existe só para o controle plantado do teste (trocar ⅛ por ¼ tem de dar fórmula errada);
 * a tela sempre usa o padrão FRACAO.
 */
export function contagemNaCelula(e: EstruturaCelula | string, fracoes: Record<TipoPosicao, number> = FRACAO): ResultadoContagem {
  const est = typeof e === 'string' ? estrutura(e) : e;
  if (!est) throw new Error(`estrutura "${String(e)}" não está no JSON (ou não tem posições)`);
  // cátions primeiro, como se escreve a fórmula
  const ions = [...est.ions].sort((a, b) => b.carga - a.carga).map((ion): ContagemDoIon => {
    const parcelas = TIPOS.map((tipo) => {
      const quantos = ion.posicoes.filter((p) => p.tipo === tipo).length;
      return { tipo, quantos, fracao: fracoes[tipo], soma: quantos * fracoes[tipo] };
    }).filter((p) => p.quantos > 0);
    // arredonda para tirar o resto de ponto flutuante (8 × 0,125 = 1 exato, mas por via das dúvidas)
    const total = Math.round(parcelas.reduce((s, p) => s + p.soma, 0) * 1e9) / 1e9;
    return { id: ion.id, simbolo: ion.simbolo, elemento: elementoDo(ion.id), carga: ion.carga, parcelas, total };
  });
  const inteiros = ions.every((i) => Number.isInteger(i.total));
  const z = inteiros ? ions.map((i) => i.total).reduce((a, b) => mdc(a, b)) : NaN;
  const formulaDaCelula = ions.map((i) => `${i.elemento}${inteiros ? sub(i.total) : `(${i.total})`}`).join('');
  const formulaMinima = inteiros ? ions.map((i) => `${i.elemento}${sub(i.total / z)}`).join('') : '?';
  const cargaTotal = Math.round(ions.reduce((s, i) => s + i.carga * i.total, 0) * 1e9) / 1e9;
  return { estrutura: est.id, ions, formulaDaCelula, formulaMinima, z, cargaTotal };
}

/** Por que uma fração escolhida pelo aluno está certa ou errada (o erro também se ensina). */
export function explicarFracao(tipo: TipoPosicao, escolhida: number): { certo: boolean; motivo: string } {
  const certa = FRACAO[tipo];
  const n = CELULAS_QUE_DIVIDEM[tipo];
  if (Math.abs(escolhida - certa) < 1e-9) {
    return {
      certo: true,
      motivo: tipo === 'interior' ? 'O íon do interior não é dividido com nenhuma vizinha: conta inteiro.' : `Um íon ${NO_LUGAR[tipo]} é dividido por ${n} células: cada uma fica com 1/${n}.`,
    };
  }
  const tipoDaEscolha = TIPOS.find((t) => Math.abs(FRACAO[t] - escolhida) < 1e-9);
  const pista = tipoDaEscolha ? ` Essa fração vale para o íon ${NO_LUGAR[tipoDaEscolha]}, que ${tipoDaEscolha === 'interior' ? 'não é dividido' : `é dividido por ${CELULAS_QUE_DIVIDEM[tipoDaEscolha]} células`}.` : '';
  return {
    certo: false,
    motivo: `Conte as células que se encontram nesse ponto: ${NO_LUGAR[tipo]} são ${n}.${pista}`,
  };
}

// ---------- dados por estrutura (para os cartões) ----------
const MADELUNG = dados.energia_de_rede.madelung as { estrutura: string; M: number | string; fonte: string }[];
/** Constante de Madelung da estrutura (Miessler, Tab. 7.2, p. 225), ou null se pendente. */
export function madelung(idEstrutura: string): { M: number; fonte: string } | null {
  const m = MADELUNG.find((x) => x.estrutura === idEstrutura);
  return m && typeof m.M === 'number' ? { M: m.M, fonte: m.fonte } : null;
}

// ---------- 2. Ciclo de Born–Haber ----------
export interface PassoBornHaber {
  ordem: number;
  etapa: string;
  dh_kj_mol: number | null;
  fonte: string;
}
export interface SalBornHaber {
  id: string;
  formula: string;
  tipo_de_carga: string;
  passos: PassoBornHaber[];
  dhf_kj_mol: number;
  dhf_fonte: string;
  u_bfhc_crc_kj_mol?: number;
  u_pot_calc_crc_kj_mol?: number;
  tolerancia_kj_mol: number;
  fechamento?: string;
  nota?: string;
  fonte: string;
}
export const SAIS_BORN_HABER = dados.born_haber as SalBornHaber[];
export const salBornHaber = (id: string) => SAIS_BORN_HABER.find((s) => s.id === id);

/** Constante dos gases (CODATA 2018, NIST: https://physics.nist.gov/cgi-bin/cuu/Value?r), em kJ/(mol·K). */
export const R_KJ = 8.314462618e-3;
export const T_PADRAO = 298.15;

/**
 * Quantos cátions (a) e ânions (b) há numa fórmula, a partir das cargas ("2+/1−" → a = 1, b = 2).
 * É a neutralidade: a·z₊ = b·|z₋| com os menores inteiros.
 */
export function proporcaoDasCargas(tipoDeCarga: string): { a: number; b: number } {
  const m = /^(\d)\+\/(\d)[−-]$/.exec(tipoDeCarga.trim());
  if (!m) throw new Error(`tipo de carga "${tipoDeCarga}" não reconhecido`);
  const zc = Number(m[1]);
  const za = Number(m[2]);
  const d = mdc(zc, za);
  return { a: za / d, b: zc / d };
}

/**
 * Correção do CRC entre a entalpia de rede (ΔH_L) e a energia U_POT para íons monoatômicos:
 * ΔH_L = U_POT + (n_M/2 − 2)·a·RT + (n_X/2 − 2)·b·RT, com n = 3 para íon monoatômico (CRC, "Lattice Energies", p. 12-22).
 * Para íons monoatômicos fica −(a + b)·RT/2: −2,48 kJ/mol no NaCl e −3,72 no CaF₂ (como o JSON registra).
 */
export function correcaoCrc(a: number, b: number, T = T_PADRAO): number {
  return (3 / 2 - 2) * a * R_KJ * T + (3 / 2 - 2) * b * R_KJ * T;
}

export interface EtapaCalculada {
  ordem: number;
  etapa: string;
  /** ΔH da etapa (kJ/mol); na etapa da rede, vem do JSON ou do fechamento do ciclo */
  dh: number;
  /** a etapa da rede foi calculada pelo ciclo (não medida)? */
  calculada: boolean;
  /** energia ANTES e DEPOIS da etapa, contada a partir dos elementos (0 kJ/mol) */
  de: number;
  ate: number;
  fonte: string;
}
export interface ResultadoBornHaber {
  sal: string;
  formula: string;
  etapas: EtapaCalculada[];
  dhf: number;
  /** ΔH da formação da rede (negativo: energia liberada) */
  dhRede: number;
  /** energia de rede como o site mostra: positiva = energia liberada ao formar o sólido */
  energiaDeRede: number;
  /** U equivalente ao do CRC (= |ΔH_rede| menos a correção RT), quando o sal tem U do CRC */
  uEquivalente: number | null;
  uCrc: number | null;
  /** diferença |uEquivalente − uCrc| (ou o resíduo do ciclo, quando todas as etapas são medidas) */
  diferenca: number;
  tolerancia: number;
  fecha: boolean;
}

/**
 * Ciclo de Born–Haber (Miessler, 5ª ed., p. 223; dados do CRC): soma das etapas = ΔfH.
 * Quando a etapa da rede não tem valor (NaCl, CaF₂), ela sai do fechamento: ΔH_rede = ΔfH − (etapas 1 a 4).
 * Depois o resultado é comparado com o U_BFHC do CRC (p. 12-24), dentro da tolerância declarada no JSON.
 * `sinais` existe só para o controle plantado (trocar o sinal da afinidade tem de reprovar).
 */
export function cicloBornHaber(s: SalBornHaber | string, sinais: Record<number, 1 | -1> = {}): ResultadoBornHaber {
  const sal = typeof s === 'string' ? salBornHaber(s) : s;
  if (!sal) throw new Error(`sal "${String(s)}" não está no JSON`);
  const passos = [...sal.passos].sort((a, b) => a.ordem - b.ordem);
  const valor = (p: PassoBornHaber) => (p.dh_kj_mol === null ? null : p.dh_kj_mol * (sinais[p.ordem] ?? 1));
  const somaConhecida = passos.reduce((acc, p) => acc + (valor(p) ?? 0), 0);
  const faltando = passos.filter((p) => p.dh_kj_mol === null);
  if (faltando.length > 1) throw new Error('o ciclo só fecha com uma etapa desconhecida');

  let nivel = 0;
  const etapas = passos.map((p): EtapaCalculada => {
    const calculada = p.dh_kj_mol === null;
    const dh = calculada ? sal.dhf_kj_mol - somaConhecida : (valor(p) as number);
    const de = nivel;
    nivel += dh;
    return { ordem: p.ordem, etapa: p.etapa, dh, calculada, de, ate: nivel, fonte: p.fonte };
  });
  const rede = etapas.find((e) => /rede/i.test(e.etapa)) ?? etapas[etapas.length - 1];
  const dhRede = rede.dh;
  const uCrc = sal.u_bfhc_crc_kj_mol ?? null;
  let uEquivalente: number | null = null;
  let diferenca: number;
  if (uCrc !== null) {
    const { a, b } = proporcaoDasCargas(sal.tipo_de_carga);
    // ΔH_L = U + correção  →  U = |ΔH_L| − correção (a correção é negativa, então U fica um pouco maior)
    uEquivalente = Math.abs(dhRede) - correcaoCrc(a, b);
    diferenca = Math.abs(uEquivalente - uCrc);
  } else {
    // todas as etapas medidas (ex.: LiF do livro): a soma tem de dar a ΔfH
    diferenca = Math.abs(nivel - sal.dhf_kj_mol);
  }
  return {
    sal: sal.id,
    formula: sal.formula,
    etapas,
    dhf: sal.dhf_kj_mol,
    dhRede,
    energiaDeRede: Math.abs(dhRede),
    uEquivalente,
    uCrc,
    diferenca,
    tolerancia: sal.tolerancia_kj_mol,
    fecha: diferenca <= sal.tolerancia_kj_mol + 1e-9,
  };
}

/**
 * Ordem das etapas no DESENHO da escada (o que precisa existir antes de cada uma).
 * 1 sublimação e 2 dissociação: livres. 3 ionização: precisa do metal gasoso (1).
 * 4 afinidade: precisa do não metal gasoso (2) e, neste diagrama, do elétron que a ionização liberou (3).
 * 5 rede: precisa dos dois íons gasosos (3 e 4).
 * Pela lei de Hess a soma não depende da ordem; a ordem só garante que cada degrau parte de espécies que existem.
 */
export const PRE_REQUISITOS: Readonly<Record<number, readonly number[]>> = { 1: [], 2: [], 3: [1], 4: [2, 3], 5: [3, 4] };
const POR_QUE_FALTA: Readonly<Record<number, string>> = {
  1: 'ainda não há metal no estado gasoso: sublime o metal primeiro',
  2: 'ainda não há átomos do não metal separados: dissocie a molécula primeiro',
  3: 'neste diagrama, o elétron que o não metal captura é o que o metal perdeu: ionize o metal primeiro',
  4: 'falta o ânion gasoso: o não metal ainda não capturou o elétron',
};

/** O aluno escolheu a etapa `ordem` depois de `feitas`: pode? Se não, por quê. */
export function podeFazerEtapa(ordem: number, feitas: readonly number[]): { pode: boolean; motivo: string } {
  if (feitas.includes(ordem)) return { pode: false, motivo: 'Essa etapa já está na escada.' };
  const faltam = (PRE_REQUISITOS[ordem] ?? []).filter((p) => !feitas.includes(p));
  if (faltam.length === 0) return { pode: true, motivo: '' };
  return { pode: false, motivo: `Ainda não: ${POR_QUE_FALTA[faltam[0]]}.` };
}

// ---------- 3. Bandas: cadeia de Hückel ----------
export interface ResultadoBandas {
  n: number;
  /** (E − α)/|β| de cada nível, do mais baixo ao mais alto (β < 0: o nível ligante fica embaixo) */
  energias: number[];
  /** largura da banda em |β| (mais alto − mais baixo) */
  largura: number;
}

/**
 * Cadeia linear de N átomos iguais, um orbital por átomo, só vizinhos interagindo (método de Hückel).
 * Os autovalores têm fórmula fechada: E_k = α + 2β·cos(kπ/(N+1)), k = 1…N. Unidade: β (nenhum valor numérico inventado).
 * Como β é negativo (o orbital ligante fica mais baixo), em unidades de |β| a energia é (E − α)/|β| = −2·cos(kπ/(N+1)).
 * A largura 4|β|·cos(π/(N+1)) tende a 4|β| quando N cresce: os níveis viram uma banda (Miessler, 7.3, p. 227–228).
 */
export function bandasDeHuckel(n: number): ResultadoBandas {
  if (!Number.isInteger(n) || n < 1) throw new Error('N tem de ser inteiro ≥ 1');
  const energias: number[] = [];
  for (let k = 1; k <= n; k++) energias.push(-2 * Math.cos((k * Math.PI) / (n + 1)));
  energias.sort((a, b) => a - b);
  return { n, energias, largura: energias[energias.length - 1] - energias[0] };
}

/** Coeficiente do átomo j (1…N) no orbital k da cadeia: c_j = sen(jkπ/(N+1)). Usado no teste para conferir H·c = E·c. */
export const coeficienteHuckel = (n: number, k: number, j: number) => Math.sin((j * k * Math.PI) / (n + 1));

export interface OcupacaoDaBanda {
  /** níveis cheios (2 elétrons cada), do mais baixo */
  cheios: number;
  /** um nível com 1 elétron só (quando N·e é ímpar) */
  meioCheio: boolean;
  /** energia do nível de Fermi em |β| (meio caminho entre o último ocupado e o primeiro vazio; ou o topo, se a banda encheu) */
  fermi: number;
  /** a banda ficou cheia? então, para conduzir, o elétron teria de saltar até outra banda */
  bandaCheia: boolean;
  /** distância (em |β|) do último nível ocupado ao primeiro vazio DENTRO da banda; null se a banda encheu */
  distanciaAoVazio: number | null;
}

/**
 * Coloca os elétrons (e por átomo, 1 ou 2) nos níveis, dois por nível, do mais baixo para cima.
 * Com 1 elétron por átomo, metade da banda fica cheia e há nível vazio colado ao último ocupado: conduz.
 * Com 2, a banda enche: falta nível vazio por perto (Miessler, 7.3, p. 227, Fig. 7.14).
 */
export function ocupacaoDaBanda(b: ResultadoBandas, eletronsPorAtomo: 1 | 2): OcupacaoDaBanda {
  const total = b.n * eletronsPorAtomo;
  const cheios = Math.floor(total / 2);
  const meioCheio = total % 2 === 1;
  const ultimo = cheios + (meioCheio ? 1 : 0) - 1; // índice do último nível com elétron
  const bandaCheia = cheios === b.n;
  if (bandaCheia) return { cheios, meioCheio, fermi: b.energias[b.n - 1], bandaCheia, distanciaAoVazio: null };
  // nível meio cheio: o vazio mais próximo é o próprio nível (spin oposto) → distância 0
  const proximoVazio = meioCheio ? ultimo : ultimo + 1;
  const distanciaAoVazio = b.energias[proximoVazio] - b.energias[ultimo];
  const fermi = (b.energias[ultimo] + b.energias[proximoVazio]) / 2;
  return { cheios, meioCheio, fermi, bandaCheia, distanciaAoVazio };
}

// ---------- 4. Classe do sólido pela lacuna ----------
export interface LacunaDeMaterial {
  material: string;
  lacuna_ev: number | string;
  classe: string;
  fonte: string;
}
export const LACUNAS = dados.bandas.lacunas_ev as LacunaDeMaterial[];
/** Só os materiais cuja lacuna tem número com fonte (o diamante, pendente, fica de fora). */
export const LACUNAS_COM_FONTE = LACUNAS.filter((l): l is LacunaDeMaterial & { lacuna_ev: number } => typeof l.lacuna_ev === 'number');

export type ClasseSolido = 'condutor' | 'semicondutor' | 'lacuna-larga';
/** O livro chama de semicondutor a lacuna de "cerca de 2 eV ou menos" (Miessler, 7.3, p. 227–228). */
export const LIMITE_SEMICONDUTOR_EV = 2;

/**
 * Classe pela lacuna (Miessler, 7.3, p. 227–229):
 *  · lacuna zero (bandas encostadas ou parcialmente cheias): condutor;
 *  · até ≈ 2 eV: semicondutor;
 *  · acima disso: "lacuna larga". O livro ainda chama GaP (2,27 eV) e ZnS (3,8 eV) de semicondutores (Tab. 7.3, p. 229)
 *    e não dá um valor a partir do qual o material passa a "isolante"; por isso o modelo NÃO inventa esse corte.
 */
export function classePelaLacuna(lacunaEv: number): { classe: ClasseSolido; rotulo: string } {
  if (!Number.isFinite(lacunaEv) || lacunaEv < 0) throw new Error('lacuna inválida');
  if (lacunaEv === 0) return { classe: 'condutor', rotulo: 'condutor (sem lacuna)' };
  if (lacunaEv <= LIMITE_SEMICONDUTOR_EV) return { classe: 'semicondutor', rotulo: 'semicondutor' };
  return { classe: 'lacuna-larga', rotulo: 'lacuna larga (semicondutor de lacuna larga ou isolante)' };
}

/** Classe de um material do JSON: só responde se a lacuna tem fonte; senão devolve pendente (nunca inventa). */
export function classeDoSolido(material: string):
  | { material: string; lacuna: number; classe: ClasseSolido; rotulo: string; classeDoLivro: string; fonte: string }
  | { material: string; lacuna: null; pendente: true; classeDoLivro: string; fonte: string } {
  const m = LACUNAS.find((l) => l.material === material);
  if (!m) throw new Error(`material "${material}" não está no JSON`);
  if (typeof m.lacuna_ev !== 'number') return { material, lacuna: null, pendente: true, classeDoLivro: m.classe, fonte: m.fonte };
  return { material, lacuna: m.lacuna_ev, ...classePelaLacuna(m.lacuna_ev), classeDoLivro: m.classe, fonte: m.fonte };
}

// ---------- 5. Defeitos num retículo 2D (Schottky e Frenkel) ----------
export type TipoDefeito = 'schottky' | 'frenkel';
export interface Sitio {
  id: string;
  ion: 'cation' | 'anion';
  /** posição no retículo perfeito (unidades da distância cátion–ânion) */
  de: { x: number; y: number };
  /** posição depois do defeito (igual a `de` se o íon não se mexe) */
  ate: { x: number; y: number };
  move: boolean;
}
export interface RedeComDefeito {
  colunas: number;
  linhas: number;
  sitios: Sitio[];
  /** lugares que ficam vazios depois do defeito */
  vazios: { x: number; y: number; ion: 'cation' | 'anion' }[];
  /** o íon foi para um interstício (Frenkel)? */
  intersticial: { x: number; y: number } | null;
}

/**
 * Corte 2D de um retículo tipo NaCl (cátion e ânion alternados, como num tabuleiro) com um defeito pontual.
 *  · Schottky: um cátion e um ânion vizinhos saem para a superfície (coluna extra à direita): ficam DOIS vazios
 *    e a carga continua zero (CRC, glossário "Defect", p. 2-43).
 *  · Frenkel: um cátion pula para um interstício (centro de um quadrado de íons) e deixa UM vazio (CRC, p. 2-43;
 *    Miessler chama o par de vazio + autointersticial, 7.6, p. 237).
 * É um esquema: o retículo real é 3D e o interstício real depende da estrutura.
 */
export function redeComDefeito(tipo: TipoDefeito, colunas = 6, linhas = 5): RedeComDefeito {
  if (colunas < 4 || linhas < 3) throw new Error('retículo pequeno demais para o defeito');
  const sitios: Sitio[] = [];
  for (let j = 0; j < linhas; j++) {
    for (let i = 0; i < colunas; i++) {
      const p = { x: i, y: j };
      sitios.push({ id: `${i}-${j}`, ion: (i + j) % 2 === 0 ? 'cation' : 'anion', de: p, ate: p, move: false });
    }
  }
  // o íon que sai: um cátion perto do centro (i + j par)
  const ci = Math.floor(colunas / 2) - 1;
  let cj = Math.floor(linhas / 2);
  if ((ci + cj) % 2 !== 0) cj -= 1; // garante que (ci, cj) é cátion
  const cation = sitios.find((s) => s.de.x === ci && s.de.y === cj)!;
  const vazios: RedeComDefeito['vazios'] = [];
  let intersticial: RedeComDefeito['intersticial'] = null;
  if (tipo === 'schottky') {
    const anion = sitios.find((s) => s.de.x === ci + 1 && s.de.y === cj)!; // vizinho à direita: ânion
    // destino na superfície: uma coluna nova (x = colunas), mantendo o tabuleiro (cátion em x + y par)
    // linha da superfície onde cabe um cátion (x + y par), perto do meio
    const yCat = (colunas + cj) % 2 === 0 ? cj : cj - 1;
    cation.ate = { x: colunas, y: yCat };
    anion.ate = { x: colunas, y: yCat + 1 };
    cation.move = anion.move = true;
    vazios.push({ ...cation.de, ion: 'cation' }, { ...anion.de, ion: 'anion' });
  } else {
    intersticial = { x: ci + 0.5, y: cj - 0.5 };
    cation.ate = intersticial;
    cation.move = true;
    vazios.push({ ...cation.de, ion: 'cation' });
  }
  return { colunas, linhas, sitios, vazios, intersticial };
}

/** Carga total do retículo (cátion +1, ânion −1): o defeito de Schottky e o de Frenkel a conservam. */
export const cargaDaRede = (r: RedeComDefeito) => r.sitios.reduce((s, x) => s + (x.ion === 'cation' ? 1 : -1), 0);

export interface DefeitoDoJson {
  tipo: string;
  definicao: string;
  exemplo: string;
  fonte: string;
}
export const DEFEITOS = dados.defeitos as DefeitoDoJson[];
/** A definição do JSON para Schottky ou Frenkel (com a fonte, para o cartão). */
export const defeito = (tipo: TipoDefeito) => DEFEITOS.find((d) => d.tipo.toLowerCase() === tipo)!;
