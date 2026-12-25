// ============================================================
// analitica-qualitativa.ts — modelo puro do módulo 4 da Analítica (análise qualitativa: marcha dos sulfetos).
// Sem tela. Números: src/data/analitica-qualitativa.json (fonte e revisão em cada bloco).
// Química: [S²⁻] = K1·K2·[H2S] / [H⁺]² (Skoog, Eq. 11.42, p. 306); o sulfeto M precipita quando [M²⁺]·[S²⁻] > Kps.
// ============================================================
import dados from '../data/analitica-qualitativa.json';

export const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');

export interface Sulfeto { id: string; cation: string; ksp: number; grupo: 'II' | 'III'; cor: string }
export const SULFETOS: Sulfeto[] = dados.sulfetos.itens as Sulfeto[];
export const PH_GRUPO_II = dados.ph_de_grupo.grupo_II;
export const PH_GRUPO_III = dados.ph_de_grupo.grupo_III;

/** [S²⁻] livre (mol/L) em solução saturada de H2S a um dado pH. */
export function concentracaoSulfetoLivre(ph: number, cH2S: number = dados.sulfeto.c_h2s): number {
  const h = 10 ** -ph;
  return (dados.sulfeto.k1k2 * cH2S) / (h * h);
}

export interface ResultadoSulfeto {
  id: string;
  precipita: boolean;
  /** [M²⁺] que sobra em equilíbrio (mol/L), no máximo cM */
  restante: number;
  /** fração do cátion retirada da solução (0 a 1) */
  fracaoRetirada: number;
  /** retirada ≥ 99,9 %: separação quantitativa */
  quantitativo: boolean;
}

/** Quais sulfetos precipitam a um dado pH, com cada cátion em concentração inicial cM (mol/L). */
export function quaisSulfetosPrecipitam(ph: number, cM = 0.01, cH2S: number = dados.sulfeto.c_h2s): ResultadoSulfeto[] {
  const s = concentracaoSulfetoLivre(ph, cH2S);
  return SULFETOS.map((x) => {
    const eq = x.ksp / s;
    const precipita = cM * s > x.ksp;
    const restante = precipita ? eq : cM;
    const fracaoRetirada = 1 - restante / cM;
    return { id: x.id, precipita, restante, fracaoRetirada, quantitativo: fracaoRetirada >= dados.limite_precipitacao_quantitativa.fracao };
  });
}

/** Menor pH em que o sulfeto retira o cátion de forma quantitativa (varredura de 0,01 em 0,01 de 0 a 14). */
export function phMinimoQuantitativo(id: string, cM = 0.01): number | null {
  for (let i = 0; i <= 1400; i++) {
    const ph = i / 100;
    const r = quaisSulfetosPrecipitam(ph, cM).find((x) => x.id === id)!;
    if (r.quantitativo) return ph;
  }
  return null;
}

/** Menor pH em que o sulfeto começa a precipitar (forma fechada da Eq. 11.42; pode ser negativo). */
export function phInicio(id: string, cM = 0.01): number {
  const x = SULFETOS.find((s) => s.id === id)!;
  return -0.5 * Math.log10((dados.sulfeto.k1k2 * dados.sulfeto.c_h2s * cM) / x.ksp);
}

// ---------- Marcha dos cátions (âncora) ----------
export type Cation = 'Ag' | 'Cu' | 'Zn' | 'Ba' | 'Na';
export interface Solido { cation: Cation; formula: string; cor: string }
export interface Reagente { id: string; rotulo: string; sub: string; grupo: string; solidos: Partial<Record<Cation, { formula: string; cor: string }>> }
export const CATIONS = dados.marcha.cations as { id: Cation; ion: string }[];
export const REAGENTES = dados.marcha.reagentes as unknown as Reagente[];
export const ionDe = (c: Cation) => CATIONS.find((x) => x.id === c)!.ion;

export interface Marcha {
  /** cátions ainda dissolvidos no tubo */
  liquido: Cation[];
  /** sólido em suspensão, à espera da centrífuga */
  suspenso: Solido[];
  reagente: string | null;
  /** o que foi para cada frasco de grupo (por id de reagente); [] = reagente usado, nada precipitou */
  frascos: Record<string, Solido[]>;
}
export const iniciarMarcha = (amostra: Cation[]): Marcha => ({ liquido: [...amostra], suspenso: [], reagente: null, frascos: {} });

/** Pinga um reagente. Devolve null se o gesto não é possível (tubo turvo ou reagente já usado). */
export function pingar(m: Marcha, id: string): Marcha | null {
  if (m.suspenso.length || id in m.frascos) return null;
  const r = REAGENTES.find((x) => x.id === id)!;
  const suspenso = m.liquido.filter((c) => r.solidos[c]).map((c) => ({ cation: c, ...r.solidos[c]! }));
  if (!suspenso.length) return { ...m, frascos: { ...m.frascos, [id]: [] } };
  return { ...m, liquido: m.liquido.filter((c) => !r.solidos[c]), suspenso, reagente: id };
}
/** Centrifuga: o sólido vai para o frasco do grupo e o líquido fica no tubo. */
export function centrifugar(m: Marcha): Marcha | null {
  if (!m.suspenso.length || !m.reagente) return null;
  return { ...m, suspenso: [], reagente: null, frascos: { ...m.frascos, [m.reagente]: m.suspenso } };
}
export const prontoParaChama = (m: Marcha) => !m.suspenso.length && REAGENTES.every((r) => r.id in m.frascos);
/** A marcha separou de verdade? Nenhum frasco pode ter mais de um cátion. */
export const separou = (m: Marcha) => Object.values(m.frascos).every((f) => f.length <= 1);
/** Amostra incógnita com 2 a 4 dos cinco cátions (`sorteio` devolve número em [0, 1)). */
export function sortearAmostra(sorteio: () => number = Math.random): Cation[] {
  const n = 2 + Math.floor(sorteio() * 3);
  const resto = CATIONS.map((c) => c.id);
  const tirados = new Set<Cation>();
  while (tirados.size < n) tirados.add(resto.splice(Math.floor(sorteio() * resto.length), 1)[0]);
  return CATIONS.map((c) => c.id).filter((c) => tirados.has(c));
}

// ---------- Mesa de tubos (cenas 2, 4 e 6) ----------
export interface Tubo { nome: string; cor: string; nivel: number; solidos: { nome: string; cor: string; quanto: number }[]; bolhas?: boolean; anel?: boolean }
/** Resultado de soltar um reagente num tubo: `etapa` só muda quando algo aconteceu. */
export interface Passo<E> { estado: E; msg: string }

// ---------- Grupo I: cada confirmação libera a seguinte ----------
export interface GrupoI { chumboFora: boolean; cromato: boolean; amonia: boolean; nitrico: boolean }
export const GRUPO_I: GrupoI = { chumboFora: false, cromato: false, amonia: false, nitrico: false };
export type TuboGrupoI = 'solido' | 'quente' | 'prata';
export function aplicarGrupoI(e: GrupoI, reagente: string, tubo: TuboGrupoI): Passo<GrupoI> {
  const nada = (msg: string) => ({ estado: e, msg });
  if (reagente === 'agua') {
    if (tubo !== 'solido') return nada('A água quente serve para lavar o sólido: solte-a no primeiro tubo.');
    if (e.chumboFora) return nada('O PbCl₂ já saiu com a primeira lavagem.');
    return { estado: { ...e, chumboFora: true }, msg: 'A água quente dissolveu o PbCl₂ e levou o Pb²⁺ para o segundo tubo. AgCl e Hg₂Cl₂ continuam sólidos.' };
  }
  if (reagente === 'cromato') {
    if (tubo !== 'quente') return nada('O cromato confirma o Pb²⁺ dissolvido: solte-o no tubo da água de lavagem.');
    if (!e.chumboFora) return nada('Este tubo ainda está vazio. Lave o sólido com água quente primeiro.');
    if (e.cromato) return nada('O PbCrO₄ amarelo já confirmou o chumbo.');
    return { estado: { ...e, cromato: true }, msg: 'Pb²⁺ + CrO₄²⁻ → PbCrO₄: o sólido amarelo confirma o chumbo.' };
  }
  if (reagente === 'amonia') {
    if (tubo !== 'solido') return nada('A amônia age sobre o sólido que sobrou no primeiro tubo.');
    if (!e.chumboFora) return nada('O PbCl₂ ainda está no sólido e atrapalharia a leitura. Lave com água quente antes.');
    if (e.amonia) return nada('A prata já passou para o terceiro tubo como [Ag(NH₃)₂]⁺.');
    return { estado: { ...e, amonia: true }, msg: 'O AgCl dissolveu como [Ag(NH₃)₂]⁺ e foi para o terceiro tubo. O Hg₂Cl₂ escureceu: Hg preto misturado a HgNH₂Cl branco confirma o Hg₂²⁺.' };
  }
  if (tubo !== 'prata') return nada('O HNO₃ confirma a prata: solte-o no terceiro tubo.');
  if (!e.amonia) return nada('Este tubo ainda está vazio. A amônia é que traz a prata para cá.');
  if (e.nitrico) return nada('O AgCl já voltou: prata confirmada.');
  return { estado: { ...e, nitrico: true }, msg: 'O ácido transformou NH₃ em NH₄⁺, desfez o complexo e o AgCl branco voltou: prata confirmada.' };
}

// ---------- Anfóteros e aminocomplexos ----------
export interface Anfoteros { aluminioFora: boolean; tiocianato: boolean; cobre: boolean }
export const ANFOTEROS: Anfoteros = { aluminioFora: false, tiocianato: false, cobre: false };
export type TuboAnfotero = 'mistura' | 'aluminio' | 'cobre';
export function aplicarAnfoteros(e: Anfoteros, reagente: string, tubo: TuboAnfotero): Passo<Anfoteros> {
  const nada = (msg: string) => ({ estado: e, msg });
  if (tubo === 'aluminio') return nada(e.aluminioFora ? 'Aqui só há [Al(OH)₄]⁻ incolor. Trabalhe nos outros dois tubos.' : 'Este tubo está vazio: ele recebe o que o NaOH dissolver.');
  if (reagente === 'naoh') {
    if (tubo === 'cobre') return nada('O Cu(OH)₂ não se dissolve em NaOH diluído. Tente a amônia.');
    if (e.tiocianato) return nada('O ferro já está dissolvido e confirmado.');
    if (e.aluminioFora) return nada('O Fe(OH)₃ não se dissolve nem com mais NaOH: ele não é anfótero nessas condições.');
    return { estado: { ...e, aluminioFora: true }, msg: 'O Al(OH)₃ aceitou mais OH⁻ e passou para o tubo do meio como [Al(OH)₄]⁻. O Fe(OH)₃ ficou sólido.' };
  }
  if (reagente === 'amonia') {
    if (tubo === 'mistura') return nada(e.tiocianato ? 'O ferro já está confirmado neste tubo.' : 'Nada mudou: em NH₃/NH₄Cl, Fe(III) e Al(III) continuam como hidróxidos.');
    if (e.cobre) return nada('O cobre já está todo em solução como [Cu(NH₃)₄]²⁺.');
    return { estado: { ...e, cobre: true }, msg: 'O Cu(OH)₂ dissolveu: a amônia forma [Cu(NH₃)₄]²⁺, de azul intenso.' };
  }
  if (tubo === 'cobre') return nada('O SCN⁻ em ácido é o teste do Fe³⁺: solte-o no tubo do ferro.');
  if (!e.aluminioFora) return nada('O ácido dissolveria os dois hidróxidos juntos. Separe o alumínio com NaOH primeiro.');
  if (e.tiocianato) return nada('O vermelho-sangue já confirmou o ferro.');
  return { estado: { ...e, tiocianato: true }, msg: 'O ácido dissolveu o Fe(OH)₃ e o SCN⁻ formou [Fe(SCN)(H₂O)₅]²⁺: vermelho-sangue, ferro confirmado.' };
}

// ---------- Chama ----------
export const CHAMAS = dados.chama.itens;

// ---------- Ânions ----------
export interface Anion { id: string; ion: string; gas: boolean; bario: string | null; prata: { formula: string; cor: string; nh3: number | null } | null; anel: boolean }
export const ANIONS = dados.anions.itens as Anion[];
export type Teste = 'hcl' | 'bario' | 'bario-acido' | 'prata' | 'nh3-6' | 'nh3-15' | 'anel';
export type TuboAnion = 'gas' | 'bario' | 'prata' | 'anel';
export const TUBO_DO_TESTE: Record<Teste, TuboAnion> = { hcl: 'gas', bario: 'bario', 'bario-acido': 'bario', prata: 'prata', 'nh3-6': 'prata', 'nh3-15': 'prata', anel: 'anel' };

/** O que se vê no tubo ao fazer o teste (texto curto e comparável). */
export function observar(a: Anion, t: Teste): string {
  if (t === 'hcl') return a.gas ? 'bolhas' : 'nada';
  if (t === 'bario') return a.bario ? 'sólido branco' : 'nada';
  if (t === 'bario-acido') return !a.bario ? 'nada' : a.bario === 'fica' ? 'sólido continua' : 'sólido dissolve';
  if (t === 'prata') return a.prata ? `sólido ${a.prata.cor}` : 'nada';
  if (t === 'anel') return a.anel ? 'anel marrom' : 'nada';
  if (!a.prata) return 'nada';
  return a.prata.nh3 !== null && a.prata.nh3 <= (t === 'nh3-6' ? 6 : 15) ? 'sólido dissolve' : 'sólido continua';
}
/** Ânions que explicam TODAS as observações feitas com a incógnita. */
export const compativeis = (incognita: Anion, feitos: Teste[]) => ANIONS.filter((a) => feitos.every((t) => observar(a, t) === observar(incognita, t)));

/** Por que o teste ainda não pode ser feito (ou null, se pode). */
export function impedimento(incognita: Anion, feitos: Teste[], t: Teste): string | null {
  const viu = (x: Teste) => feitos.includes(x) && observar(incognita, x) !== 'nada';
  if (feitos.includes(t)) return 'Este teste já foi feito neste tubo.';
  if (t === 'bario-acido') {
    if (!feitos.includes('bario')) return 'Pingue BaCl₂ antes: o HNO₃ testa se o sólido de bário se dissolve.';
    if (!viu('bario')) return 'Não há sólido neste tubo para o HNO₃ dissolver.';
  }
  if (t === 'nh3-6' || t === 'nh3-15') {
    if (!feitos.includes('prata')) return 'Pingue AgNO₃ antes: a amônia testa se o haleto de prata se dissolve.';
    if (!viu('prata')) return 'Não há sólido neste tubo para a amônia dissolver.';
    if ((['nh3-6', 'nh3-15'] as Teste[]).some((x) => feitos.includes(x) && observar(incognita, x) === 'sólido dissolve')) return 'O sólido já se dissolveu.';
  }
  if (t === 'anel') {
    if (viu('hcl') || viu('bario') || viu('prata')) return 'Outro teste já deu positivo: o anel marrom não é necessário nesta amostra.';
    if (!(['hcl', 'bario', 'prata'] as Teste[]).every((x) => feitos.includes(x))) return 'Deixe o anel marrom por último: ele só interessa se HCl, BaCl₂ e AgNO₃ derem negativo.';
  }
  return null;
}
