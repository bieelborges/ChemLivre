// ============================================================
// redox.ts — o MODELO PURO do módulo 7 (Redox: diagramas de Latimer e de Frost).
// Aqui mora toda a "química" das figuras; as telas (src/components/redox/) só LEEM estas funções:
//   1. latimerParaFrost: transforma a "escada" de E° (Latimer) nos pontos (estado de oxidação, nE°) do Frost;
//   2. desproporciona / comproporcionam: o veredito pela regra do Latimer (E° da direita > E° da esquerda)
//      e a mesma resposta pela geometria (ponto acima ou abaixo da reta entre as vizinhas);
//   3. potencialPulando: o E° entre dois estados que não são vizinhos, (Σ nE°)/(Σ n);
//   4. janelaDaAgua / estavelEmAgua: os limites da água em função do pH (equação de Nernst, 298 K).
// Sem DOM e sem Svelte. Dados em src/data/redox.json (cada número tem fonte e página).
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 8, p. 250–253
// (página impressa = PDF − 15). Cl, Mn, Cr e a água: CRC Handbook, "Electrochemical Series" (texto local).
//
// Analogia: o diagrama de Frost é um perfil de trilha. O eixo y (nE°) é a "altitude" de energia livre de cada
// estado de oxidação; o que está no alto de um morro (acima da reta entre os vizinhos) rola para os dois lados
// (desproporciona); o que está no fundo de um vale atrai os vizinhos para dentro dele (comproporcionamento).
// Por que nE° e não E°? Porque potencial NÃO se soma (não é função de estado); ΔG° = −nFE° se soma
// (Miessler, Exemplo 8.1, p. 251). Então o eixo do Frost acumula n·E°, que é −ΔG°/F.
// ============================================================
import dados from '../data/redox.json';

// ---------- tipos ----------
export type IdElemento = 'N' | 'Cl' | 'Mn' | 'Cr' | 'O';
export type Meio = 'acido' | 'basico';

export interface Especie {
  id: string;
  formula: string;
  nome: string;
  estado_de_oxidacao: number;
}
export interface Etapa {
  de: string;
  para: string;
  /** elétrons por átomo do elemento = variação do estado de oxidação */
  n: number;
  /** E° em volts; uma etapa sem fonte ("lacuna") vem como texto "[PENDENTE_FONTE]" no JSON e vira null aqui */
  E: number | null;
  tipo: 'direta' | 'derivada' | 'lacuna';
  semirreacao: string;
  fonte: string;
}
/** Um diagrama de Latimer: espécies do MAIS oxidado (esquerda) para o MAIS reduzido (direita) e as etapas entre vizinhas. */
export interface Latimer {
  elemento: IdElemento;
  meio: Meio;
  especies: Especie[];
  etapas: Etapa[];
  /** id da espécie que fica em (estado de oxidação, 0) no Frost (a de estado 0, quando existe) */
  referencia: string;
}

interface EtapaJson {
  de: string;
  para: string;
  n: number;
  E_V: number | string;
  tipo: string;
  semirreacao: string;
  fonte: string;
}
interface MeioJson {
  referencia_do_eixo_y?: string;
  especies?: Especie[];
  potenciais?: EtapaJson[];
  frost?: { especie: string; estado_de_oxidacao: number; nE_V: number; segmento?: string }[];
}

const ELEMENTOS = dados.elementos as unknown as { id: string; nome: string; meios: Record<Meio, MeioJson> }[];

/** Nomes para a tela. */
export const NOME_DO_ELEMENTO: Readonly<Record<IdElemento, string>> = {
  N: 'nitrogênio',
  Cl: 'cloro',
  Mn: 'manganês',
  Cr: 'cromo',
  O: 'oxigênio',
};
export const NOME_DO_MEIO: Readonly<Record<Meio, string>> = { acido: 'ácido (pH 0)', basico: 'básico (pH 14)' };

/** O JSON do meio pedido (ou undefined se o meio não tiver dados de verdade). O oxigênio vem do bloco `h2o2`. */
function meioJson(elemento: IdElemento, meio: Meio): MeioJson | undefined {
  if (elemento === 'O') {
    const m = (dados.h2o2 as unknown as Record<Meio, MeioJson>)[meio];
    return m ? { ...m, referencia_do_eixo_y: 'O2' } : undefined;
  }
  const m = ELEMENTOS.find((e) => e.id === elemento)?.meios[meio];
  return m && Array.isArray(m.especies) && Array.isArray(m.potenciais) ? m : undefined;
}

const comoEtapa = (p: EtapaJson): Etapa => ({
  de: p.de,
  para: p.para,
  n: p.n,
  E: typeof p.E_V === 'number' ? p.E_V : null,
  tipo: (typeof p.E_V === 'number' ? p.tipo : 'lacuna') as Etapa['tipo'],
  semirreacao: p.semirreacao,
  fonte: p.fonte,
});

/** O diagrama de Latimer de um elemento num meio, lido do JSON; null se o meio não tem dados (ex.: N em base). */
export function latimer(elemento: IdElemento, meio: Meio): Latimer | null {
  const m = meioJson(elemento, meio);
  if (!m?.especies || !m.potenciais) return null;
  const especies = [...m.especies];
  const zero = especies.find((e) => e.estado_de_oxidacao === 0);
  return {
    elemento,
    meio,
    especies,
    etapas: m.potenciais.map(comoEtapa),
    referencia: zero?.id ?? especies[especies.length - 1].id,
  };
}

/**
 * Elementos e meios que a tela oferece. O Mn só em ácido: em base o CRC local não traz a etapa MnO₂ → Mn(OH)₃,
 * e o Frost ficaria em dois pedaços sem eixo comum (decisão de 10/12/2026: o Cr cobre o meio básico).
 */
export const MEIOS_DISPONIVEIS: Readonly<Record<'N' | 'Cl' | 'Mn' | 'Cr', readonly Meio[]>> = {
  N: ['acido'],
  Cl: ['acido', 'basico'],
  Mn: ['acido'],
  Cr: ['acido', 'basico'],
};

// ---------- 1. Latimer → Frost ----------

export interface PontoFrost {
  id: string;
  formula: string;
  nome: string;
  /** eixo x */
  estado: number;
  /** eixo y: nE° em V, relativo à referência do segmento */
  nE: number;
  /** índice na lista de espécies do Latimer (0 = mais oxidada) */
  indice: number;
  /** pedaço do diagrama (0, 1...): só há mais de um quando uma etapa é lacuna (sem fonte) */
  segmento: number;
  /**
   * true se a etapa que liga este ponto ao seu vizinho na direção da referência foi CALCULADA (soma de duas semirreações
   * do livro, `tipo: "derivada"`) e não lida direto (ex.: ClO⁻ do cloro em base). A tela avisa.
   */
  calculado: boolean;
}
export interface Frost {
  pontos: PontoFrost[];
  /** true se todas as etapas têm valor: um só eixo, uma só referência */
  completo: boolean;
  /** índices das etapas sem fonte (o desenho mostra tracejado, nunca valor) */
  lacunas: number[];
}

/**
 * Constrói os pontos do diagrama de Frost a partir de um Latimer (Miessler, p. 251–252):
 * a espécie de referência (estado 0) fica em nE° = 0; cada etapa A → B (A mais oxidada) muda nE° de Δox·E°:
 *     nE°(A) − nE°(B) = [ox(A) − ox(B)] · E°(A/B).
 * Subindo a escada (para o lado oxidado) soma-se; descendo, subtrai-se.
 * Se houver etapa sem valor (lacuna), o diagrama se parte: cada pedaço ganha a própria referência
 * (a espécie mais perto do estado 0) e `completo` fica false. Nunca se inventa o degrau que falta.
 */
export function frostDeLatimer(l: Latimer): Frost {
  const { especies, etapas } = l;
  const lacunas = etapas.map((e, i) => (e.E === null ? i : -1)).filter((i) => i >= 0);
  // pedaços contínuos de espécies: um corte a cada lacuna
  const pedacos: number[][] = [[]];
  especies.forEach((_, i) => {
    pedacos[pedacos.length - 1].push(i);
    if (i < etapas.length && etapas[i].E === null) pedacos.push([]);
  });
  const pontos: PontoFrost[] = [];
  pedacos.forEach((idx, segmento) => {
    // referência do pedaço: a espécie de referência, se estiver nele; senão a de estado mais perto de 0
    const naRef = idx.find((i) => especies[i].id === l.referencia);
    const r =
      naRef ??
      idx.reduce((melhor, i) => (Math.abs(especies[i].estado_de_oxidacao) < Math.abs(especies[melhor].estado_de_oxidacao) ? i : melhor), idx[0]);
    const nE = new Map<number, number>([[r, 0]]);
    const calc = new Map<number, boolean>([[r, false]]);
    // para o lado oxidado (índices menores): nE(A) = nE(B) + Δox·E
    for (let i = r - 1; i >= idx[0]; i--) {
      const e = etapas[i];
      const dox = especies[i].estado_de_oxidacao - especies[i + 1].estado_de_oxidacao;
      nE.set(i, nE.get(i + 1)! + dox * (e.E as number));
      calc.set(i, e.tipo === 'derivada');
    }
    // para o lado reduzido (índices maiores): nE(B) = nE(A) − Δox·E
    for (let i = r + 1; i <= idx[idx.length - 1]; i++) {
      const e = etapas[i - 1];
      const dox = especies[i - 1].estado_de_oxidacao - especies[i].estado_de_oxidacao;
      nE.set(i, nE.get(i - 1)! - dox * (e.E as number));
      calc.set(i, e.tipo === 'derivada');
    }
    for (const i of idx) {
      const s = especies[i];
      pontos.push({ id: s.id, formula: s.formula, nome: s.nome, estado: s.estado_de_oxidacao, nE: nE.get(i)!, indice: i, segmento, calculado: calc.get(i)! });
    }
  });
  return { pontos, completo: lacunas.length === 0, lacunas };
}

/** Atalho com os nomes do contrato: Frost de um elemento num meio (null se o meio não tem dados). */
export function latimerParaFrost(elemento: IdElemento, meio: Meio): Frost | null {
  const l = latimer(elemento, meio);
  return l ? frostDeLatimer(l) : null;
}

/** Os pontos de Frost escritos no JSON pelo bibliógrafo (para o teste conferir que o modelo os reproduz). */
export function frostDoJson(elemento: IdElemento, meio: Meio) {
  return meioJson(elemento, meio)?.frost ?? [];
}

// ---------- 2. Desproporcionamento e comproporcionamento ----------

/** F (CODATA 2018), para ΔG° = −nFE°. Vem do JSON (água → nernst). */
export const FARADAY = dados.agua.nernst.F_C_mol;

/** ΔG° em kJ (por mol da reação escrita, com n mols de elétrons) a partir de E° em V: ΔG° = −nFE°. */
export const deltaG_kJ = (n: number, E: number) => (-n * FARADAY * E) / 1000;

export interface VereditoDesproporcionamento {
  especie: Especie;
  /** null: espécie na ponta da escada, ou vizinha de uma lacuna (não há dois E° para comparar) */
  desproporciona: boolean | null;
  /** produtos: o vizinho mais oxidado (esquerda) e o mais reduzido (direita) */
  oxidado?: Especie;
  reduzido?: Especie;
  /** E° da etapa da esquerda (oxidado → espécie) e da direita (espécie → reduzido) */
  Eesquerda?: number;
  Edireita?: number;
  /** E° da reação de desproporcionamento = E°(direita) − E°(esquerda) (positivo = espontânea) */
  Ereacao?: number;
  /** coeficientes por átomo: (a + c) B → c A + a C, com a = ox(A) − ox(B) e c = ox(B) − ox(C) */
  coeficientes?: { especie: number; oxidado: number; reduzido: number; eletrons: number };
  /** a mesma resposta pela geometria do Frost: o ponto fica acima da reta entre as vizinhas? */
  acimaDaReta?: boolean;
  /** distância vertical (V) do ponto à reta entre as vizinhas (positiva = acima) */
  folga?: number;
  motivo: string;
}

/**
 * A espécie i desproporciona? Regra no Latimer escrito do mais oxidado para o mais reduzido (Miessler, p. 251):
 * desproporciona quando o E° da DIREITA é MAIOR que o da ESQUERDA (H₂O₂: 0,695 < 1,763, então desproporciona).
 * No Frost, é o mesmo que o ponto ficar ACIMA da reta que liga os dois vizinhos (calculado aqui também, para conferir).
 */
export function desproporcionaNo(l: Latimer, i: number): VereditoDesproporcionamento {
  const especie = l.especies[i];
  if (i <= 0 || i >= l.especies.length - 1) {
    return { especie, desproporciona: null, motivo: `${especie.formula} está na ponta da escada: só tem um vizinho, não há para onde desproporcionar dentro deste diagrama.` };
  }
  const esq = l.etapas[i - 1];
  const dir = l.etapas[i];
  if (esq.E === null || dir.E === null) {
    return { especie, desproporciona: null, motivo: `Falta o E° de uma das etapas vizinhas de ${especie.formula} (sem fonte): não dá para julgar.` };
  }
  const A = l.especies[i - 1];
  const C = l.especies[i + 1];
  const a = A.estado_de_oxidacao - especie.estado_de_oxidacao;
  const c = especie.estado_de_oxidacao - C.estado_de_oxidacao;
  const Ereacao = dir.E - esq.E;
  // geometria: reta entre A e C no Frost (x = estado, y = nE°), avaliada no estado de B
  const f = frostDeLatimer(l).pontos;
  const pA = f[i - 1];
  const pB = f[i];
  const pC = f[i + 1];
  const yReta = pC.nE + ((pA.nE - pC.nE) * (pB.estado - pC.estado)) / (pA.estado - pC.estado);
  const folga = pB.nE - yReta;
  const desproporciona = dir.E > esq.E;
  const v = (x: number) => x.toFixed(3).replace('.', ',');
  return {
    especie,
    desproporciona,
    oxidado: A,
    reduzido: C,
    Eesquerda: esq.E,
    Edireita: dir.E,
    Ereacao,
    coeficientes: { especie: a + c, oxidado: c, reduzido: a, eletrons: a * c },
    acimaDaReta: folga > 0,
    folga,
    motivo: desproporciona
      ? `E° da direita (${v(dir.E)} V) > E° da esquerda (${v(esq.E)} V): ${especie.formula} se converte em ${A.formula} e ${C.formula}; E° da reação = ${v(Ereacao)} V.`
      : `E° da direita (${v(dir.E)} V) < E° da esquerda (${v(esq.E)} V): ${especie.formula} é estável frente ao desproporcionamento em ${A.formula} e ${C.formula}.`,
  };
}

/** Com os nomes do contrato: veredito da espécie i (0 = mais oxidada) de um elemento num meio. */
export function desproporciona(elemento: IdElemento, meio: Meio, i: number): VereditoDesproporcionamento | null {
  const l = latimer(elemento, meio);
  return l && i >= 0 && i < l.especies.length ? desproporcionaNo(l, i) : null;
}

/**
 * E° entre dois estados quaisquer do mesmo Latimer (i mais oxidado, j mais reduzido; a ordem é corrigida):
 * E°(i/j) = Σ(n·E°) / Σn ao longo das etapas (soma de ΔG°; Miessler, Exemplo 8.1, p. 251 e a leitura da inclinação, p. 252).
 * null se alguma etapa do caminho não tiver valor.
 */
export function potencialPulandoNo(l: Latimer, i: number, j: number): number | null {
  const [a, b] = i < j ? [i, j] : [j, i];
  if (a === b || a < 0 || b >= l.especies.length) return null;
  let soma = 0;
  for (let k = a; k < b; k++) {
    const e = l.etapas[k];
    if (e.E === null) return null;
    soma += (l.especies[k].estado_de_oxidacao - l.especies[k + 1].estado_de_oxidacao) * e.E;
  }
  return soma / (l.especies[a].estado_de_oxidacao - l.especies[b].estado_de_oxidacao);
}

export function potencialPulando(elemento: IdElemento, meio: Meio, i: number, j: number): number | null {
  const l = latimer(elemento, meio);
  return l ? potencialPulandoNo(l, i, j) : null;
}

export interface VereditoComproporcionamento {
  comproporcionam: boolean;
  /** a espécie intermediária que se forma (a que fica mais ABAIXO da reta entre i e j); null se não há intermediária */
  produto: Especie | null;
  /** E° da reação: E°(i → produto) − E°(produto → j); positivo = espontânea */
  Ereacao: number | null;
  /** quanto cada intermediária fica abaixo (positivo) ou acima (negativo) da reta entre i e j, em V */
  candidatos: { especie: Especie; abaixo: number }[];
  motivo: string;
}

/**
 * Duas espécies (i mais oxidada, j mais reduzida) comproporcionam se alguma intermediária k fica ABAIXO da reta
 * entre elas no Frost: o oxidante i se reduz até k e o redutor j se oxida até k. É o inverso do desproporcionamento.
 * Escolhe a intermediária mais funda (a mais estável). Para vizinhas (sem intermediária), a resposta é "não".
 */
export function comproporcionamNo(l: Latimer, i: number, j: number): VereditoComproporcionamento {
  const [a, b] = i < j ? [i, j] : [j, i];
  const nulo = (motivo: string): VereditoComproporcionamento => ({ comproporcionam: false, produto: null, Ereacao: null, candidatos: [], motivo });
  if (a === b || a < 0 || b >= l.especies.length) return nulo('Escolha duas espécies diferentes.');
  if (b - a < 2) return nulo(`${l.especies[a].formula} e ${l.especies[b].formula} são vizinhas: não há estado intermediário para se formar.`);
  const f = frostDeLatimer(l).pontos;
  const pA = f[a];
  const pB = f[b];
  if (pA.segmento !== pB.segmento) return nulo('Entre as duas há uma etapa sem fonte: não dá para comparar no mesmo eixo.');
  const candidatos = [];
  for (let k = a + 1; k < b; k++) {
    const yReta = pB.nE + ((pA.nE - pB.nE) * (f[k].estado - pB.estado)) / (pA.estado - pB.estado);
    candidatos.push({ especie: l.especies[k], abaixo: yReta - f[k].nE, k });
  }
  const fundo = candidatos.reduce((m, c) => (c.abaixo > m.abaixo ? c : m), candidatos[0]);
  const E1 = potencialPulandoNo(l, a, fundo.k);
  const E2 = potencialPulandoNo(l, fundo.k, b);
  const Ereacao = E1 !== null && E2 !== null ? E1 - E2 : null;
  const sim = fundo.abaixo > 0;
  return {
    comproporcionam: sim,
    produto: sim ? fundo.especie : null,
    Ereacao: sim ? Ereacao : null,
    candidatos: candidatos.map(({ especie, abaixo }) => ({ especie, abaixo })),
    motivo: sim
      ? `${fundo.especie.formula} fica abaixo da reta entre ${l.especies[a].formula} e ${l.especies[b].formula}: as duas reagem e formam ${fundo.especie.formula}.`
      : `Nenhum estado intermediário fica abaixo da reta entre ${l.especies[a].formula} e ${l.especies[b].formula}: elas não comproporcionam.`,
  };
}

export function comproporcionam(elemento: IdElemento, meio: Meio, i: number, j: number): VereditoComproporcionamento | null {
  const l = latimer(elemento, meio);
  return l ? comproporcionamNo(l, i, j) : null;
}

// ---------- 3. A água como limite (Nernst) ----------

/** Inclinação de Nernst a 298,15 K: 2,303·RT/F ≈ 0,05916 V por unidade de pH (R e F do CODATA 2018). */
export const INCLINACAO_NERNST = (Math.LN10 * dados.agua.nernst.R_J_mol_K * dados.agua.nernst.T_K) / dados.agua.nernst.F_C_mol;

export interface JanelaDaAgua {
  pH: number;
  /** O₂/H₂O: acima disto, a forma oxidada do par OXIDA a água a O₂ */
  superior: number;
  /** H⁺/H₂: abaixo disto, a forma reduzida do par REDUZ a água a H₂ */
  inferior: number;
}

/**
 * Limites da água em função do pH (Nernst; nos dois pares há 1 próton por elétron, m/n = 1):
 *   O₂/H₂O: E = 1,229 − 0,0592·pH;   H⁺/H₂: E = 0 − 0,0592·pH.
 * Em pH 14 isto dá 0,401 e −0,828 V, os valores do CRC em meio básico (o teste confere).
 */
export function janelaDaAgua(pH: number): JanelaDaAgua {
  return {
    pH,
    superior: dados.agua.acido.o2_h2o.E_V - INCLINACAO_NERNST * pH,
    inferior: dados.agua.acido.h_h2.E_V - INCLINACAO_NERNST * pH,
  };
}

export type ComportamentoNaAgua = 'oxida-a-agua' | 'estavel' | 'reduz-a-agua';

/**
 * Um par com potencial E no pH dado: acima do limite superior, a forma oxidada oxida a água (sai O₂);
 * abaixo do inferior, a forma reduzida reduz a água (sai H₂); entre os dois, o par convive com a água.
 * É um veredito TERMODINÂMICO: a reação pode ser lenta (Miessler, p. 253: "termodinâmico" não diz a velocidade).
 */
export function estavelEmAgua(E: number, pH: number): ComportamentoNaAgua {
  const j = janelaDaAgua(pH);
  if (E > j.superior) return 'oxida-a-agua';
  if (E < j.inferior) return 'reduz-a-agua';
  return 'estavel';
}

export interface ParNaAgua {
  elemento: IdElemento;
  meio: Meio;
  pH: number;
  oxidado: Especie;
  reduzido: Especie;
  E: number;
  comportamento: ComportamentoNaAgua;
  /** distância (V) até o limite da água mais próximo: perto de 0 = veredito "por pouco" */
  margem: number;
  /** true se o E° veio de uma etapa calculada (ou de soma de etapas) e não de uma linha só do livro */
  calculado: boolean;
}

/** Pares escolhidos para a figura da água (ids do JSON). Só pares com valor; nada de interpolar entre pH 0 e 14. */
const PARES_DA_AGUA: Readonly<Record<Meio, readonly [IdElemento, string, string][]>> = {
  acido: [
    ['N', 'NO3-', 'NO'],
    ['Cl', 'Cl2', 'Cl-'],
    ['Mn', 'MnO4-', 'MnO2'],
    ['Mn', 'Mn3+', 'Mn2+'],
    ['Mn', 'Mn2+', 'Mn'],
    ['Cr', 'Cr2O72-', 'Cr3+'],
    ['Cr', 'Cr3+', 'Cr2+'],
  ],
  basico: [
    ['Cl', 'ClO-', 'Cl-'],
    ['Cl', 'Cl2', 'Cl-'],
    ['Cr', 'CrO42-', 'CrOH3'],
    ['Cr', 'CrOH3', 'Cr'],
  ],
};

/** Os pares de um meio com o E° (pH 0 no ácido, pH 14 no básico) e o veredito frente à água. */
export function paresNaAgua(meio: Meio): ParNaAgua[] {
  const pH = meio === 'acido' ? 0 : 14;
  const lista: ParNaAgua[] = [];
  for (const [el, ox, red] of PARES_DA_AGUA[meio]) {
    const l = latimer(el, meio);
    if (!l) continue;
    const i = l.especies.findIndex((e) => e.id === ox);
    const j = l.especies.findIndex((e) => e.id === red);
    const E = potencialPulandoNo(l, i, j);
    if (E === null || i < 0 || j < 0) continue;
    const calculado = j - i > 1 || l.etapas.slice(i, j).some((e) => e.tipo !== 'direta');
    const jan = janelaDaAgua(pH);
    const margem = Math.min(Math.abs(E - jan.superior), Math.abs(E - jan.inferior));
    lista.push({ elemento: el, meio, pH, oxidado: l.especies[i], reduzido: l.especies[j], E, comportamento: estavelEmAgua(E, pH), margem, calculado });
  }
  return lista;
}

/**
 * Pares que aparecem com o MESMO E° nos dois meios (mesmas espécies, nenhum H⁺ ou OH⁻ na semirreação, ex.: Cl₂/Cl⁻):
 * pela equação de Nernst, o potencial deles não depende do pH, e a figura pode desenhá-los como reta horizontal.
 */
export function paresIndependentesDoPh(): ParNaAgua[] {
  const basico = paresNaAgua('basico');
  return paresNaAgua('acido').filter((a) =>
    basico.some((b) => b.oxidado.id === a.oxidado.id && b.reduzido.id === a.reduzido.id && b.elemento === a.elemento && Math.abs(b.E - a.E) < 1e-9),
  );
}

// ---------- utilidades para a tela e para o teste ----------

/** Confere pontos do modelo contra valores do livro (id → nE°), com tolerância em V. Usado pelos controles plantados. */
export function confereFrost(pontos: readonly PontoFrost[], livro: Readonly<Record<string, number>>, tolerancia = 0.01): boolean {
  return Object.entries(livro).every(([id, v]) => {
    const p = pontos.find((x) => x.id === id);
    return p !== undefined && Math.abs(p.nE - v) <= tolerancia;
  });
}

/** Faixa do eixo y com folga e SEM valores vazios (lista vazia → [−1, 1]; nunca −Infinity nem NaN no SVG). */
export function faixaDoEixo(valores: readonly number[], folga = 0.5): { min: number; max: number } {
  const v = valores.filter((x) => Number.isFinite(x));
  if (v.length === 0) return { min: -1, max: 1 };
  let min = Math.min(...v, 0);
  let max = Math.max(...v, 0);
  if (max - min < 1) {
    max += 0.5;
    min -= 0.5;
  }
  return { min: Math.floor((min - folga) * 2) / 2, max: Math.ceil((max + folga) * 2) / 2 };
}

export type TipoVeredito = 'desproporciona' | 'comproporciona' | 'ponta' | 'sem-dado';
export interface VereditoDaEspecie {
  tipo: TipoVeredito;
  /** frase curta para a tela */
  texto: string;
  /** E° da reação (desproporcionamento ou comproporcionamento dos vizinhos), quando há */
  Ereacao: number | null;
}

/**
 * O veredito que a âncora mostra para uma espécie: acima da reta → desproporciona nos vizinhos;
 * abaixo → é estável e os dois vizinhos COMPROPORCIONAM para formá-la; na ponta ou junto de lacuna → sem veredito.
 */
export function vereditoDaEspecie(l: Latimer, i: number): VereditoDaEspecie {
  const d = desproporcionaNo(l, i);
  if (d.desproporciona === null) {
    const ponta = i <= 0 || i >= l.especies.length - 1;
    return { tipo: ponta ? 'ponta' : 'sem-dado', texto: d.motivo, Ereacao: null };
  }
  const v = (x: number) => volts(x, 3);
  if (d.desproporciona) {
    return {
      tipo: 'desproporciona',
      texto: `Acima da reta: ${d.especie.formula} desproporciona em ${d.oxidado!.formula} e ${d.reduzido!.formula} (E° da reação = +${v(d.Ereacao!)} V).`,
      Ereacao: d.Ereacao!,
    };
  }
  const c = comproporcionamNo(l, i - 1, i + 1);
  return {
    tipo: 'comproporciona',
    texto: `Abaixo da reta: ${d.especie.formula} é estável; ${d.oxidado!.formula} e ${d.reduzido!.formula} comproporcionam e formam ${d.especie.formula} (E° da reação = +${v(c.Ereacao ?? -d.Ereacao!)} V).`,
    Ereacao: c.Ereacao,
  };
}

/** E° curto para a tela: no máximo 3 casas, sem zeros inventados (1,07 fica 1,07; 1,35827 vira 1,358). */
export function eCurto(E: number): string {
  const s = String(Number(E.toFixed(3))).replace('.', ',');
  return s.startsWith('-') ? `−${s.slice(1)}` : s;
}

/** Número em português, com sinal de menos tipográfico: −1,870 */
export function volts(x: number, casas = 3): string {
  const s = Math.abs(x).toFixed(casas).replace('.', ',');
  return x < 0 && Number(s.replace(',', '.')) !== 0 ? `−${s}` : s;
}
