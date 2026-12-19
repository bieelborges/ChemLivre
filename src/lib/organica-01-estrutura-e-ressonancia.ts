// ============================================================
// organica-01-estrutura-e-ressonancia.ts — modelo puro do módulo 1 de Orgânica.
// Carga formal, hibridização, validade de contribuintes de ressonância, equilíbrio ácido-base por pKa
// e validade de setas curvas. Dados: src/data/organica-01-estrutura-e-ressonancia.json.
// ============================================================
import dados from '../data/organica-01-estrutura-e-ressonancia.json';

export const R_KJ = dados.R_kJ_mol_K.valor;
const ELETRONEG = dados.eletronegatividade_pauling as Record<string, number | string>;
const VALENCIA = dados.eletrons_de_valencia as Record<string, number | string>;

/** F = Z − U − S/2 (Z: elétrons de valência; U: não ligantes; S: compartilhados). */
export function calcularCargaFormal(eletronsValencia: number, eletronsNaoLigantes: number, eletronsCompartilhados: number): number {
  return eletronsValencia - eletronsNaoLigantes - eletronsCompartilhados / 2;
}

export type Hibridizacao = 'sp3' | 'sp2' | 'sp';

export function inferirHibridizacao(numeroEsterico: number, numeroLigacoesPi: number) {
  if (!Number.isInteger(numeroEsterico) || numeroEsterico < 2 || numeroEsterico > 4) throw new Error('número estérico fora de 2–4');
  const tabela = {
    4: { hibridizacao: 'sp3' as Hibridizacao, geometria: 'tetraédrica', anguloIdealGraus: 109.5, percentualCaraterS: 25, maxPi: 0 },
    3: { hibridizacao: 'sp2' as Hibridizacao, geometria: 'trigonal plana', anguloIdealGraus: 120, percentualCaraterS: 100 / 3, maxPi: 1 },
    2: { hibridizacao: 'sp' as Hibridizacao, geometria: 'linear', anguloIdealGraus: 180, percentualCaraterS: 50, maxPi: 2 },
  } as const;
  const t = tabela[numeroEsterico as 2 | 3 | 4];
  if (numeroLigacoesPi < 0 || numeroLigacoesPi > t.maxPi) throw new Error('número de ligações π incompatível com a hibridização');
  const { maxPi: _m, ...resto } = t;
  return resto;
}

// ---------- ressonância ----------
export interface Atomo { id: string; el: string; h: number; nao: number }
export type Ligacao = [string, string, number];
export interface Estrutura { atomos: Atomo[]; ligacoes: Ligacao[] }
export type ErroRessonancia = 'violacao-octeto' | 'movimento-de-atomo' | 'carga-liquida-alterada';

const ordemDe = (e: Estrutura, id: string) => e.ligacoes.filter((l) => l[0] === id || l[1] === id).reduce((s, l) => s + l[2], 0);

/** Elétrons ao redor do átomo: não ligantes + 2 por ordem de ligação (H ligados contam como ligações simples). */
export function eletronsAoRedor(e: Estrutura, id: string): number {
  const a = e.atomos.find((x) => x.id === id)!;
  return a.nao + 2 * (ordemDe(e, id) + a.h);
}

export function cargaFormalDoAtomo(e: Estrutura, id: string): number {
  const a = e.atomos.find((x) => x.id === id)!;
  return calcularCargaFormal(VALENCIA[a.el] as number, a.nao, 2 * (ordemDe(e, id) + a.h));
}

export const cargaLiquida = (e: Estrutura) => e.atomos.reduce((s, a) => s + cargaFormalDoAtomo(e, a.id), 0);

const maximoDeEletrons = (el: string) => (el === 'H' ? 2 : 8);

function violaOcteto(e: Estrutura) {
  return e.atomos.some((a) => eletronsAoRedor(e, a.id) > maximoDeEletrons(a.el));
}

const esqueleto = (e: Estrutura) => e.ligacoes.map(([a, b]) => [a, b].sort().join('-')).sort().join('|');
const hidrogenios = (e: Estrutura) => e.atomos.map((a) => `${a.id}:${a.h}`).sort().join('|');

/** Quanto menor, mais estável o contribuinte (regras de livro-texto, qualitativas). */
export function penalidade(e: Estrutura): number {
  let p = 0;
  for (const a of e.atomos) {
    if (a.el !== 'H' && eletronsAoRedor(e, a.id) < 8) p += 10; // octeto incompleto
    const q = cargaFormalDoAtomo(e, a.id);
    if (q !== 0) {
      p += 1; // cada carga separada custa
      const x = ELETRONEG[a.el] as number;
      p += q < 0 ? 4 - x : Math.max(0, x - 2);
    }
  }
  return Math.round(p * 100) / 100;
}

export function avaliarContribuinteRessonancia(base: Estrutura, candidata: Estrutura) {
  const erros: ErroRessonancia[] = [];
  if (violaOcteto(candidata)) erros.push('violacao-octeto');
  if (esqueleto(base) !== esqueleto(candidata) || hidrogenios(base) !== hidrogenios(candidata)) erros.push('movimento-de-atomo');
  if (cargaLiquida(base) !== cargaLiquida(candidata)) erros.push('carga-liquida-alterada');
  if (erros.length) return { valida: false, erros, pesoRelativo: 'invalida' as const };
  const d = penalidade(candidata) - penalidade(base);
  const pesoRelativo = Math.abs(d) < 0.01 ? ('equivalente' as const) : d < 0 ? ('principal' as const) : ('minor' as const);
  return { valida: true, erros, pesoRelativo };
}

// ---------- ácido-base ----------
/** HA + B⁻ → A⁻ + HB: Keq = 10^(pKa(HB) − pKa(HA)); ΔG° = −RT ln Keq. */
export function calcularEquilibrioAcidoBase(pkaAcidoReagente: number, pkaAcidoConjugadoProduto: number, temperaturaK = 298.15) {
  const deltaPka = pkaAcidoConjugadoProduto - pkaAcidoReagente;
  const keq = Math.pow(10, deltaPka);
  const deltaG0_kJmol = -R_KJ * temperaturaK * Math.log(keq);
  return { deltaPka, keq, deltaG0_kJmol, favoreceProdutos: deltaPka > 0 };
}

/** Henderson–Hasselbalch: fração do ácido que está na forma A⁻ num dado pH. */
export function fracaoIonizada(pka: number, pH: number): number {
  return 1 / (1 + Math.pow(10, pka - pH));
}

// ---------- setas curvas ----------
export type TipoOrigem = 'par-isolado' | 'ligacao-pi';
export type TipoDestino = 'proton-acido' | 'orbital-vazio' | 'carbono-carbonilico' | 'carbono-saturado';
export type TipoSitio = TipoOrigem | TipoDestino;
export type ErroSeta = 'seta-invertida-eletrofilo-para-nucleofilo' | 'carbono-pentavalente' | 'origem-sem-eletrons';

export function validarSetaCurva(origem: { tipo: TipoSitio }, destino: { tipo: TipoSitio }, estadoDestino: { saidaSimultanea?: boolean } = {}): { valida: boolean; erro?: ErroSeta } {
  if (origem.tipo === 'orbital-vazio') return { valida: false, erro: 'origem-sem-eletrons' };
  if (origem.tipo === 'proton-acido' || origem.tipo === 'carbono-carbonilico' || origem.tipo === 'carbono-saturado') return { valida: false, erro: 'seta-invertida-eletrofilo-para-nucleofilo' };
  if (destino.tipo === 'par-isolado' || destino.tipo === 'ligacao-pi') return { valida: false, erro: 'seta-invertida-eletrofilo-para-nucleofilo' };
  if (destino.tipo === 'carbono-saturado' && !estadoDestino.saidaSimultanea) return { valida: false, erro: 'carbono-pentavalente' };
  return { valida: true };
}
