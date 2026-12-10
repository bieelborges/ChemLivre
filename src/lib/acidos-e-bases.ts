// ============================================================
// acidos-e-bases.ts — o MODELO PURO do módulo 5 (Ácidos e bases: Brønsted, Lewis e HSAB).
// Aqui mora toda a "química" das figuras:
//   1. parHsab: duro combina com duro, mole com mole (Pearson), com o caso "depende" para os intermediários;
//   2. nivelamento / janelaDoSolvente: o solvente "corta" a escala de acidez;
//   3. energiasDeFronteira / lacunaHomoLumo: o HOMO da base e o LUMO do ácido (Miessler, Fig. 6.15).
// Sem DOM e sem Svelte: as telas (src/components/acidos-e-bases/) só LEEM estas funções.
// Dados em src/data/acidos-e-bases.json (cada número tem fonte e página).
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 6; página impressa = PDF − 15.
//
// Analogia: a escala de pKa é uma régua e o solvente é a moldura. O que está fora da moldura não se distingue:
// um ácido forte demais "vira" o ácido do solvente (H₃O⁺ na água), como dois holofotes fortes demais numa sala
// pequena: a sala fica igualmente clara.
// ============================================================
import dados from '../data/acidos-e-bases.json';

// ---------- tipos ----------
export type ClasseHsab = 'duro' | 'intermediario' | 'mole';
export type Papel = 'acido' | 'base';

export interface Especie {
  id: string;
  formula: string;
  nome: string;
  papel: Papel;
  classe_hsab: ClasseHsab;
  fonte: string;
}

export interface Solvente {
  id: string;
  nome: string;
  cation_acido?: string;
  anion_basico?: string;
  /** pKíon (autoprotólise) do próprio solvente; null nos apróticos */
  pK_autoprotolise: number | null;
  pK_aproximado?: boolean;
  temperatura_C?: number;
  classe: 'anfotero' | 'aprotico';
  nota?: string;
  fonte: string;
}

export interface AcidoPKa {
  id: string;
  formula: string;
  nome: string;
  /** número, null (só se sabe "<0") ou texto de pendência */
  pKa: number | string | null;
  limite?: string;
  temperatura_C?: number;
  passo: number;
  fonte: string;
  outra_fonte?: string;
}

export const ESPECIES = dados.especies as Especie[];
export const SOLVENTES = dados.solventes as Solvente[];
export const ACIDOS_PKA = dados.acidos_pka as AcidoPKa[];
export const ACIDOS = ESPECIES.filter((e) => e.papel === 'acido');
export const BASES = ESPECIES.filter((e) => e.papel === 'base');

export const especie = (id: string) => ESPECIES.find((e) => e.id === id);
export const solvente = (id: string) => SOLVENTES.find((s) => s.id === id);
export const acidoPKa = (id: string) => ACIDOS_PKA.find((a) => a.id === id);

const CLASSES: ClasseHsab[] = ['duro', 'intermediario', 'mole'];
export const rotuloDaClasse = (c: ClasseHsab) => ({ duro: 'duro', intermediario: 'intermediário', mole: 'mole' })[c];

/** O que a classe quer dizer, como TENDÊNCIA (Miessler, p. 199 e 201–202). */
export const DESCRICAO_DA_CLASSE: Record<ClasseHsab, string> = {
  duro: 'pequeno, de carga alta e pouco polarizável',
  intermediario: 'fica no meio do caminho: o comportamento depende do parceiro',
  mole: 'grande, de carga baixa e muito polarizável',
};

/**
 * Avisos que o PRÓPRIO livro faz sobre espécies da tabela (Miessler, p. 201–202).
 * A classe da tabela vale, mas o aluno precisa saber que o livro a ressalva.
 */
export const RESSALVAS: Record<string, string> = {
  'Cl-': 'O livro o põe na coluna das bases duras, mas diz que é "menos duro" que o F⁻ (p. 201).',
  'Cr3+': 'Está na coluna dos ácidos duros, mas o livro avisa que não se encaixa na descrição geral (p. 201).',
  'Fe3+': 'Está na coluna dos ácidos duros, mas o livro avisa que não se encaixa na descrição geral (p. 201).',
  'Zn2+': 'O livro usa o Zn²⁺ como íon pequeno e duro ao discutir o SCN⁻ (p. 201), mas a tabela o põe no meio.',
  'Cu2+': 'Na tabela fica no meio; em outra classificação do livro (Ahrland–Chatt–Davies) aparece entre os moles (p. 200).',
};

/** Carga formal lida do sobrescrito da fórmula ("Mg²⁺" → +2, "F⁻" → −1, "NO₂⁻" → −1); espécie neutra volta 0. */
export function cargaDa(formula: string): number {
  const m = /([²³]?)([⁺⁻])$/.exec(formula);
  if (!m) return 0;
  const n = m[1] === '²' ? 2 : m[1] === '³' ? 3 : 1;
  return m[2] === '⁺' ? n : -n;
}

// ---------- 1. Pareamento HSAB ----------
export type Veredito = 'favoravel' | 'desfavoravel' | 'depende';
export interface ResultadoPar {
  /** true só quando a regra aponta par bom (duro–duro ou mole–mole) */
  favoravel: boolean;
  /** 'depende' = envolve intermediário: a regra não decide (nunca é "errado") */
  veredito: Veredito;
  motivo: string;
  /** ressalvas do livro sobre as espécies do par */
  ressalvas: string[];
}

function achar(x: Especie | string, papel: Papel): Especie {
  const e = typeof x === 'string' ? especie(x) : x;
  if (!e) throw new Error(`espécie "${String(x)}" não está no JSON`);
  if (e.papel !== papel) throw new Error(`"${e.id}" é ${e.papel === 'acido' ? 'ácido' : 'base'}, mas foi usado como ${papel === 'acido' ? 'ácido' : 'base'}`);
  return e;
}

/**
 * Regra de Pearson como TENDÊNCIA (Miessler, p. 199–202): duro–duro e mole–mole são os pares preferidos;
 * duro–mole é o par desfavorecido; com um intermediário a regra não decide ("depende").
 */
export function parHsab(acido: Especie | string, base: Especie | string): ResultadoPar {
  const a = achar(acido, 'acido');
  const b = achar(base, 'base');
  const ressalvas = [a.id, b.id].flatMap((id) => (RESSALVAS[id] ? [RESSALVAS[id]] : []));
  const ca = a.classe_hsab;
  const cb = b.classe_hsab;
  if (ca === 'intermediario' || cb === 'intermediario') {
    const quem = ca === 'intermediario' && cb === 'intermediario' ? 'Os dois ficam no meio da escala' : `${ca === 'intermediario' ? a.formula : b.formula} fica no meio da escala`;
    return {
      favoravel: false,
      veredito: 'depende',
      motivo: `${quem}: a regra duro com duro, mole com mole não decide sozinha. Aqui pesam outros fatores (carga, tamanho, o solvente).`,
      ressalvas,
    };
  }
  if (ca === cb) {
    return {
      favoravel: true,
      veredito: 'favoravel',
      motivo:
        ca === 'duro'
          ? `${a.formula} e ${b.formula} são duros: pequenos, de carga alta e pouco polarizáveis. A atração é sobretudo eletrostática, e o par é favorecido.`
          : `${a.formula} e ${b.formula} são moles: grandes e polarizáveis. As nuvens se deformam e se sobrepõem bem (ligação mais covalente), e o par é favorecido.`,
      ressalvas,
    };
  }
  return {
    favoravel: false,
    veredito: 'desfavoravel',
    motivo: `${a.formula} é ${rotuloDaClasse(ca)} e ${b.formula} é ${rotuloDaClasse(cb)}. Como ${ca === 'duro' ? 'o duro prefere o duro' : 'o mole prefere o mole'}, este par é menos favorecido que os pares do mesmo tipo.`,
    ressalvas,
  };
}

// ---------- 2. Solventes: janela e nivelamento ----------
export interface Janela {
  solvente: string;
  /** 0 = o ácido do próprio solvente (H₃O⁺ na água) */
  min: number;
  /** pKíon do solvente */
  max: number;
  /** o livro dá "~12" (HF): valor aproximado */
  aproximada: boolean;
}

/**
 * Janela de acidez do solvente: de 0 até o pKíon, NA ESCALA DO PRÓPRIO SOLVENTE (limites derivados;
 * o livro dá só o pKíon: ver `pendente` do JSON). Solvente aprótico não tem janela (null).
 */
export function janelaDoSolvente(id: string | Solvente): Janela | null {
  const s = typeof id === 'string' ? solvente(id) : id;
  if (!s) throw new Error(`solvente "${String(id)}" não está no JSON`);
  if (s.pK_autoprotolise === null) return null;
  return { solvente: s.id, min: 0, max: s.pK_autoprotolise, aproximada: !!s.pK_aproximado };
}

/** Só se pode comparar números de pKa na MESMA escala, isto é, no mesmo solvente (Miessler, p. 170–171). */
export const escalasComparaveis = (a: string, b: string) => a === b;

export type EstadoNivelamento = 'nivelado' | 'diferenciado' | 'nao-ioniza' | 'sem-nivelamento';
export interface ResultadoNivelamento {
  estado: EstadoNivelamento;
  /** fórmula do ácido para o qual o ácido forte "vira" (H₃O⁺, NH₄⁺...) */
  vira?: string;
  motivo: string;
}

/**
 * Efeito nivelador (Miessler, p. 170–171). `pKa` está NA ESCALA DO PRÓPRIO SOLVENTE.
 *  · pKa < 0: mais forte que o ácido do solvente → doa o próton ao solvente e "vira" esse ácido (nivelado);
 *  · 0 ≤ pKa ≤ pKíon: dentro da janela, o solvente distingue as forças (diferenciado);
 *  · pKa > pKíon: nem protona o solvente de modo apreciável (não ioniza);
 *  · solvente aprótico: sem janela, sem nivelamento.
 */
export function nivelamento(solventeOuId: string | Solvente, pKa: number): ResultadoNivelamento {
  const s = typeof solventeOuId === 'string' ? solvente(solventeOuId) : solventeOuId;
  if (!s) throw new Error(`solvente "${String(solventeOuId)}" não está no JSON`);
  const j = janelaDoSolvente(s);
  if (!j) return { estado: 'sem-nivelamento', motivo: `${s.nome} não é anfótero: não nivela (e também não define uma janela de pKa).` };
  if (pKa < j.min) {
    return {
      estado: 'nivelado',
      vira: s.cation_acido,
      motivo: `Mais forte que ${s.cation_acido}: doa o próton ao solvente por completo. Na prática, a espécie ácida em solução é ${s.cation_acido}, seja qual for o ácido.`,
    };
  }
  if (pKa > j.max) {
    return { estado: 'nao-ioniza', motivo: `Mais fraco que o próprio solvente: não chega a transferir o próton a ${s.nome}.` };
  }
  return { estado: 'diferenciado', motivo: `Dentro da janela de ${s.nome}: o solvente distingue esta força das vizinhas.` };
}

/** O pKa numérico em água (CRC), ou null quando a fonte não traz o número. */
export function pKaEmAgua(id: string): number | null {
  const a = acidoPKa(id);
  return a && typeof a.pKa === 'number' ? a.pKa : null;
}

/** Ácidos que o livro diz serem nivelados em água sem dar o pKa (p. 171 e 180; o CRC indexado não os traz). */
export const NIVELADOS_PELO_LIVRO = ['HCl', 'HNO3'];

/** Nivelamento em água de um ácido da lista `acidos_pka`; sem número e sem dito do livro volta `null`. */
export function nivelamentoEmAgua(id: string): ResultadoNivelamento | null {
  const a = acidoPKa(id);
  if (!a) return null;
  const pKa = pKaEmAgua(id);
  if (pKa !== null) return nivelamento('H2O', pKa);
  if (a.limite === '<0' || NIVELADOS_PELO_LIVRO.includes(id)) return nivelamento('H2O', -1); // o livro só diz "mais forte que H₃O⁺"
  return null;
}

/** A ordem de força que o livro dá em ácido acético glacial, que DIFERENCIA o que a água nivela (p. 171). */
export const ORDEM_EM_ACETICO = ['HClO₄', 'HCl', 'H₂SO₄', 'HNO₃'];

// ---------- 3. Orbitais de fronteira (Lewis) ----------
export interface Fronteira {
  /** energia do HOMO ≈ −I, em eV (Miessler, p. 204) */
  homo: number;
  /** energia do LUMO ≈ −A, em eV */
  lumo: number;
}
interface LinhaDureza {
  especie: string;
  I: number;
  A: number;
  chi: number;
  h: number;
}
const DUREZA = dados.dureza_absoluta_ev.itens as LinhaDureza[];
/** Espécies com I e A na Tabela 6.16 (p. 205): só estas têm HOMO/LUMO na figura. */
export const COM_FRONTEIRA = DUREZA.map((d) => d.especie);

/** HOMO = −I e LUMO = −A (aproximação de Pearson, Miessler, Fig. 6.15, p. 204). Valores de ânions são aproximados (nota do livro). */
export function energiasDeFronteira(id: string): Fronteira | null {
  const d = DUREZA.find((x) => x.especie === id);
  return d ? { homo: -d.I, lumo: -d.A } : null;
}

/** Dureza absoluta h = (I − A)/2, em eV (p. 203–205). */
export function durezaAbsoluta(id: string): number | null {
  const d = DUREZA.find((x) => x.especie === id);
  return d ? (d.I - d.A) / 2 : null;
}

/**
 * Distância LUMO(ácido) − HOMO(base), em eV. Grande = interação duro–duro (sobretudo iônica, o LUMO está bem acima do HOMO);
 * pequena = mole–mole (as energias se aproximam e os orbitais se misturam bem). Miessler, p. 203–204.
 */
export function lacunaHomoLumo(acidoId: string, baseId: string): number | null {
  const a = energiasDeFronteira(acidoId);
  const b = energiasDeFronteira(baseId);
  return a && b ? a.lumo - b.homo : null;
}

export { CLASSES as CLASSES_HSAB };
