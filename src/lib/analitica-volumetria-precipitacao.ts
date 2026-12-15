// ============================================================
// analitica-volumetria-precipitacao.ts — modelo puro do módulo 6 da Analítica (argentometria).
// Sem tela: os componentes de src/components/analitica-volumetria-precipitacao/ só LEEM daqui.
// Fontes: Skoog et al., Fundamentos de Química Analítica, 8ª ed., Cap. 13 (cópia em espanhol; páginas dos cabeçalhos) e Apêndice 2.
// Números: src/data/analitica-volumetria-precipitacao.json.
// Química: as curvas usam o BALANÇO DE MASSA EXATO (sem as aproximações "só excesso" do livro). Atividade desprezada, como no livro.
//   Com sólido presente: [Ag⁺][X⁻] = Kps e (Ag total − X total) = [Ag⁺] − [X⁻]. Para vários haletos, resolve-se uma equação só em [Ag⁺].
// ============================================================
import dados from '../data/analitica-volumetria-precipitacao.json';

export { fmt, cientifico } from './analitica-atividade';

// ---------- dados ----------
export interface SalPrata {
  id: string; rotulo: string; ion: string; ksp: number; ksp_crc: number; cor: string; ksp_fonte: string; ksp_crc_fonte: string;
}
export const SAIS: SalPrata[] = dados.saltos_prata as SalPrata[];
export function sal(id: string): SalPrata {
  const s = SAIS.find((x) => x.id === id);
  if (!s) throw new Error(`sal de prata desconhecido: ${id}`);
  return s;
}
export const TAB_13_2 = dados.tabela_13_2;
export const MISTURA = dados.mistura_13_2;
export const MOHR = dados.mohr;
export const VOLHARD = dados.volhard;
export const METODOS = dados.escolha.metodos;
export const RESIDUOS = dados.residuos;

// ---------- núcleo: balanço de massa em [Ag⁺] ----------
export interface Haleto { t: number; ksp: number } // t = concentração analítica TOTAL (já diluída) e Kps do sal de prata

/** Raiz de g(a) = a + Σ max(0, Tᵢ − Kᵢ/a) − T_Ag, crescente em a; busca geométrica. Devolve [Ag⁺] em mol/L (0 se não há prata). */
export function agLivre(haletos: Haleto[], tAg: number): number {
  if (!(tAg > 0)) return 0;
  const g = (a: number) => a + haletos.reduce((s, h) => s + Math.max(0, h.t - h.ksp / a), 0) - tAg;
  let lo = 1e-40;
  let hi = tAg;
  for (let i = 0; i < 400; i++) {
    const mid = Math.sqrt(lo * hi);
    if (g(mid) < 0) lo = mid; else hi = mid;
    if (hi / lo < 1 + 1e-13) break;
  }
  return Math.sqrt(lo * hi);
}
export const pAg = (a: number): number => (a > 0 ? -Math.log10(a) : Infinity);

/** pAg exato com Ag⁺ adicionado (v mL a cAg) a vInicial mL com os haletos de concentrações c (mol/L) e Kps. */
export function pAgEmVolume(analitos: { c: number; ksp: number }[], vInicial: number, cAg: number, v: number): number {
  const vt = vInicial + v;
  const t = analitos.map((a) => ({ t: (a.c * vInicial) / vt, ksp: a.ksp }));
  return pAg(agLivre(t, (cAg * v) / vt));
}

export interface PontoCurva { v: number; pAg: number }
export interface PontoDerivada { v: number; valor: number }

/** Derivadas por diferenças finitas centrais (a malha pode ser desigual). A 1ª em cada ponto interno; a 2ª idem. */
export function derivadas(pontos: PontoCurva[]): { derivada1: PontoDerivada[]; derivada2: PontoDerivada[] } {
  const d1: PontoDerivada[] = [];
  for (let i = 1; i < pontos.length - 1; i++) d1.push({ v: pontos[i].v, valor: (pontos[i + 1].pAg - pontos[i - 1].pAg) / (pontos[i + 1].v - pontos[i - 1].v) });
  const d2: PontoDerivada[] = [];
  for (let i = 1; i < d1.length - 1; i++) d2.push({ v: d1[i].v, valor: (d1[i + 1].valor - d1[i - 1].valor) / (d1[i + 1].v - d1[i - 1].v) });
  return { derivada1: d1, derivada2: d2 };
}

/** Volume em que a 2ª derivada passa de negativa a positiva (a pAg cai: inflexão), com interpolação linear; null se não houver. */
export function inflexaoPelaSegundaDerivada(d2: PontoDerivada[], de = -Infinity, ate = Infinity): number | null {
  for (let i = 0; i < d2.length - 1; i++) {
    const a = d2[i];
    const b = d2[i + 1];
    if (a.v < de || b.v > ate) continue;
    if (a.valor < 0 && b.valor >= 0) return a.v + ((0 - a.valor) / (b.valor - a.valor)) * (b.v - a.v);
  }
  return null;
}

/** Malha mais densa em torno dos pontos de equivalência (onde a curva muda depressa). */
export function malhaDeVolumes(vMax: number, veqs: number[], n = 240): number[] {
  const base = Array.from({ length: n }, (_, i) => ((i + 1) / n) * vMax);
  const extra: number[] = [];
  for (const ve of veqs) for (let k = -40; k <= 40; k++) extra.push(ve * (1 + k * 0.0025));
  return Array.from(new Set([...base, ...extra].filter((v) => v > 0 && v <= vMax).map((v) => Number(v.toFixed(9))))).sort((a, b) => a - b);
}

// ---------- 1 haleto ----------
export interface CurvaArgentometrica {
  pontos: PontoCurva[]; vEq: number; pAgEq: number; derivada1: PontoDerivada[]; derivada2: PontoDerivada[]; vInflexao: number | null;
}
/** Haleto (cHaleto, vHaleto mL) titulado com AgNO₃ (cAg); Kps do sal. vMax padrão: 1,6 × vEq. */
export function curvaArgentometrica(cHaleto: number, vHaleto: number, cAg: number, ksp: number, vMax?: number): CurvaArgentometrica {
  const vEq = (cHaleto * vHaleto) / cAg;
  const malha = malhaDeVolumes(vMax ?? 1.6 * vEq, [vEq]);
  const pontos = malha.map((v) => ({ v, pAg: pAgEmVolume([{ c: cHaleto, ksp }], vHaleto, cAg, v) }));
  const { derivada1, derivada2 } = derivadas(pontos);
  return { pontos, vEq, pAgEq: 0.5 * -Math.log10(ksp), derivada1, derivada2, vInflexao: inflexaoPelaSegundaDerivada(derivada2, vEq * 0.5, vEq * 1.5) };
}

// ---------- Ag⁺ titulado por SCN⁻ (Volhard): a mesma curva espelhada ----------
/** Ag⁺ (cAgAmostra) titulado com SCN⁻ (cScn): pAg = pKps − pSCN, pela simetria 1:1 do balanço. */
export function curvaVolhard(cAgAmostra: number, vAmostra: number, cScn: number, ksp: number, vMax?: number): CurvaArgentometrica {
  const vEq = (cAgAmostra * vAmostra) / cScn;
  const pKsp = -Math.log10(ksp);
  const malha = malhaDeVolumes(vMax ?? 1.6 * vEq, [vEq]);
  const pontos = malha.map((v) => ({ v, pAg: pKsp - pAgEmVolume([{ c: cAgAmostra, ksp }], vAmostra, cScn, v) }));
  const { derivada1, derivada2 } = derivadas(pontos);
  // aqui pAg SOBE na equivalência: a 2ª derivada vai de positiva a negativa; usa-se o cruzamento invertido
  const inv = derivada2.map((d) => ({ v: d.v, valor: -d.valor }));
  return { pontos, vEq, pAgEq: 0.5 * pKsp, derivada1, derivada2, vInflexao: inflexaoPelaSegundaDerivada(inv, vEq * 0.5, vEq * 1.5) };
}

// ---------- 2 haletos ----------
export interface CurvaMistura {
  pontos: PontoCurva[]; vEq1: number; vEq2: number; derivada1: PontoDerivada[]; derivada2: PontoDerivada[];
  razaoKsp: number; vInflexao1: number | null; vInflexao2: number | null;
}
/** Mistura de dois haletos na mesma amostra (vInicial mL). O de menor Kps precipita primeiro e vira o "1". */
export function curvaMisturaDoisHaletos(c1: number, ksp1: number, c2: number, ksp2: number, vInicial: number, cAg: number, vMax?: number): CurvaMistura {
  if (ksp1 > ksp2) return curvaMisturaDoisHaletos(c2, ksp2, c1, ksp1, vInicial, cAg, vMax);
  const vEq1 = (c1 * vInicial) / cAg;
  const vEq2 = ((c1 + c2) * vInicial) / cAg;
  const malha = malhaDeVolumes(vMax ?? 1.25 * vEq2, [vEq1, vEq2], 300);
  const a = [{ c: c1, ksp: ksp1 }, { c: c2, ksp: ksp2 }];
  const pontos = malha.map((v) => ({ v, pAg: pAgEmVolume(a, vInicial, cAg, v) }));
  const { derivada1, derivada2 } = derivadas(pontos);
  return {
    pontos, vEq1, vEq2, derivada1, derivada2, razaoKsp: ksp1 / ksp2,
    vInflexao1: inflexaoPelaSegundaDerivada(derivada2, vEq1 * 0.8, (vEq1 + vEq2) / 2),
    vInflexao2: inflexaoPelaSegundaDerivada(derivada2, (vEq1 + vEq2) / 2, vEq2 * 1.2),
  };
}
/** Altura do salto (em unidades de pAg) numa janela de ±frac do volume de equivalência. */
export function alturaDoSalto(analitos: { c: number; ksp: number }[], vInicial: number, cAg: number, vEq: number, frac = 0.005): number {
  return pAgEmVolume(analitos, vInicial, cAg, vEq * (1 - frac)) - pAgEmVolume(analitos, vInicial, cAg, vEq * (1 + frac));
}
/** Fração do haleto 1 ainda em solução no instante em que o sólido 2 começa a se formar (Ksp1/Ksp2 = [X1]/[X2]; p. 360). */
export function haleto1NaoPrecipitado(c1: number, c2: number, ksp1: number, ksp2: number, vInicial: number, cAg: number): { x1: number; x2: number; fracao: number; v: number } {
  const v = (c1 * vInicial) / cAg; // o livro adota 25,00 mL (final do 1º salto) como o ponto em que o AgCl "se forma"
  const vt = vInicial + v;
  const x2 = (c2 * vInicial) / vt;
  const x1 = (ksp1 / ksp2) * x2;
  return { x1, x2, fracao: (x1 * vt) / (c1 * vInicial), v };
}

// ---------- método de Mohr ----------
/** Cromato como base conjugada do ácido fraco (só pKa2; a dimerização a Cr₂O₇²⁻ é ignorada e só pioraria o quadro em pH baixo). */
export const fracaoCromato = (ph: number, pka2 = MOHR.pka2_cromico): number => 1 / (1 + 10 ** (pka2 - ph));

export interface ErroMohr {
  agNoPE: number; cromatoTeorico: number; cromatoLivre: number; agNecessario: number; clNecessario: number;
  excessoMolar: number; excessoMmol: number; excessoMl: number | null; erroRelativoPct: number | null;
}
/**
 * Excesso de Ag⁺ que o Mohr exige para o Ag₂CrO₄ COMEÇAR a precipitar (p. 363).
 * cCrO4 = cromato analítico na solução final; fracaoLivre = fração que ainda é CrO₄²⁻ (1 se pH 7–10).
 * Com cAg e nEqMmol, devolve também o excesso em mL de titulante e o erro relativo (%).
 */
export function erroMetodoMohr(cCrO4: number, kspAgCl: number, kspAg2CrO4: number, volumeTotalMl: number, opc: { fracaoLivre?: number; cAg?: number; nEqMmol?: number } = {}): ErroMohr {
  const cLivre = cCrO4 * (opc.fracaoLivre ?? 1);
  const agNoPE = Math.sqrt(kspAgCl);
  const agNec = Math.sqrt(kspAg2CrO4 / cLivre);
  const clNec = kspAgCl / agNec;
  const excessoMolar = Math.max(0, agNec - clNec); // Ag total − Cl total = [Ag⁺] − [Cl⁻] (balanço)
  const excessoMmol = excessoMolar * volumeTotalMl;
  const excessoMl = opc.cAg ? excessoMmol / opc.cAg : null;
  return {
    agNoPE, cromatoTeorico: kspAg2CrO4 / kspAgCl, cromatoLivre: cLivre, agNecessario: agNec, clNecessario: clNec, excessoMolar, excessoMmol, excessoMl,
    erroRelativoPct: opc.nEqMmol && opc.cAg ? (excessoMmol / opc.nEqMmol) * 100 : null,
  };
}

// ---------- método de Volhard ----------
export interface IndicadorVolhard { scn: number; ferro: number }
/** Recuadro 13.3 (p. 365): [SCN⁻] no ponto de erro zero, a partir de [Ag⁺] = [SCN⁻] + [FeSCN²⁺] e Kps(AgSCN); e [Fe³⁺] por Kf. */
export function ferroParaErroZero(kspAgScn: number, fescnVisivel: number, kf: number): IndicadorVolhard {
  const scn = (-fescnVisivel + Math.sqrt(fescnVisivel ** 2 + 4 * kspAgScn)) / 2;
  return { scn, ferro: fescnVisivel / (kf * scn) };
}
/** [SCN⁻] em que o FeSCN²⁺ atinge a cor visível, para um [Fe³⁺] dado. */
export const scnNaViragem = (ferro: number, fescnVisivel: number, kf: number): number => fescnVisivel / (kf * ferro);

export interface ResultadoVolhard {
  scnGastoMmol: number; nClCalculadoMmol: number; erroPct: number; clDissolvido: number; excessoDeScnMmol: number;
}
/**
 * Dosagem de Cl⁻ por Volhard no EQUILÍBRIO da viragem (cálculo nosso, a partir de Kps e do balanço de massa; p. 366 só descreve o efeito).
 * nCl, nAgAdicionado (mmol), volume final (mL), [Fe³⁺] (M). Filtrado: o AgCl sai do frasco. Sem filtrar: [Cl⁻] = (Kps AgCl/Kps AgSCN)·[SCN⁻].
 */
export function volhardCloreto(nClMmol: number, nAgMmol: number, vFinalMl: number, ferro: number, filtrar: boolean, kspAgCl = sal('AgCl').ksp, kspAgScn = sal('AgSCN').ksp): ResultadoVolhard {
  const scn = scnNaViragem(ferro, VOLHARD.fescn_detectavel_M, VOLHARD.kf_fescn);
  const ag = kspAgScn / scn;
  const cl = filtrar ? 0 : (kspAgCl / kspAgScn) * scn;
  // SCN gasto = (Ag − Cl) + (excesso de balanço)·V; o ideal seria exatamente Ag − Cl
  const scnGasto = nAgMmol - nClMmol + (cl - ag + scn + VOLHARD.fescn_detectavel_M) * vFinalMl;
  const excesso = (cl - ag + scn + VOLHARD.fescn_detectavel_M) * vFinalMl;
  const nCl = nAgMmol - scnGasto;
  return { scnGastoMmol: scnGasto, nClCalculadoMmol: nCl, erroPct: ((nCl - nClMmol) / nClMmol) * 100, clDissolvido: cl, excessoDeScnMmol: excesso };
}
/** Razão Kps(AgCl)/Kps(AgSCN) = K de AgCl + SCN⁻ → AgSCN + Cl⁻. */
export const constanteDeTroca = (kspAgCl = sal('AgCl').ksp, kspAgScn = sal('AgSCN').ksp): number => kspAgCl / kspAgScn;

// ---------- método de Fajans ----------
export type CargaSuperficie = 'negativa' | 'positiva' | 'neutra';
/** Sinal da carga primária do AgCl: o íon da rede em excesso é o adsorvido (p. 364). Neutra só em v = vEq. */
export function cargaSuperficial(v: number, vEq: number, tol = 1e-9): CargaSuperficie {
  if (Math.abs(v - vEq) <= tol * Math.max(1, vEq)) return 'neutra';
  return v < vEq ? 'negativa' : 'positiva';
}

// ---------- resumo para a âncora ----------
export type MetodoId = 'mohr' | 'fajans' | 'volhard';
export interface EstadoFrasco { liquido: string; solido: string; sinal: string; viragem: boolean }
/** O que se vê no frasco em volume v (a leitura é só descrição; as cores aparecem com o texto). */
export function estadoDoFrasco(metodo: MetodoId, saisId: string, v: number, vEq: number, vViragem: number): EstadoFrasco {
  const cor = sal(saisId).cor;
  const solido = `precipitado de ${sal(saisId).rotulo} (${cor})`;
  if (metodo === 'mohr') {
    return v >= vViragem
      ? { liquido: 'amarelo do cromato', solido: `${solido} com Ag₂CrO₄ vermelho-tijolo`, sinal: 'surgiu o Ag₂CrO₄ vermelho-tijolo: ponto final', viragem: true }
      : { liquido: 'amarelo do cromato', solido, sinal: 'só o haleto de prata precipita; o cromato fica dissolvido', viragem: false };
  }
  if (metodo === 'fajans') {
    return v > vEq
      ? { liquido: 'verde-amarelado, mais claro', solido: `${solido} tingido de rosa-avermelhado`, sinal: 'o corante foi adsorvido: sólido rosa, ponto final', viragem: true }
      : { liquido: 'verde-amarelado (fluoresceinato)', solido, sinal: 'o corante é repelido da superfície negativa', viragem: false };
  }
  return v >= vViragem
    ? { liquido: 'vermelho do FeSCN²⁺', solido: 'AgSCN branco', sinal: 'FeSCN²⁺ vermelho persistente: ponto final', viragem: true }
    : { liquido: 'incolor a amarelado (Fe³⁺)', solido: 'AgSCN branco', sinal: 'o SCN⁻ ainda precipita a prata', viragem: false };
}

// ---------- leitura no cursor e viragens (para a âncora) ----------
/** Volumes que o aluno percorre: malha grossa mais pontos finos em volta de cada ponto de equivalência. */
export function volumesDeLeitura(veqs: number[], vMax: number, n = 25): number[] {
  const set = new Set<number>();
  const passo = veqs[veqs.length - 1] / n;
  for (let v = passo; v <= vMax + 1e-9; v += passo) set.add(Number(v.toFixed(6)));
  for (const ve of veqs) for (const f of [-0.02, -0.01, -0.004, -0.002, 0, 0.002, 0.004, 0.01, 0.02]) set.add(Number((ve * (1 + f)).toFixed(6)));
  return [...set].filter((v) => v <= vMax + 1e-9).sort((a, b) => a - b);
}
/** Volume de SCN⁻ além do PE até a cor do FeSCN²⁺ ficar visível, para [Fe³⁺] dado (balanço do equilíbrio; mL de titulante). */
export function excessoVolhardMl(ferro: number, vTotalMl: number, cScn: number, kspAgScn = sal('AgSCN').ksp): number {
  const scn = scnNaViragem(ferro, VOLHARD.fescn_detectavel_M, VOLHARD.kf_fescn);
  return Math.max(0, ((scn + VOLHARD.fescn_detectavel_M - kspAgScn / scn) * vTotalMl) / cScn);
}
/** Derivadas locais (pAg, dpAg/dV e d²pAg/dV²) por diferenças centrais curtas em torno de v. */
export function leituraLocal(f: (v: number) => number, v: number, h = Math.max(1e-4, v * 1e-4)): { y: number; d1: number; d2: number } {
  const a = f(v - h);
  const b = f(v);
  const c = f(v + h);
  return { y: b, d1: (c - a) / (2 * h), d2: (c - 2 * b + a) / (h * h) };
}

/** Fração de cada haleto já precipitada (0 a 1) em v mL de titulante; sólido só existe se [Ag⁺]·[X⁻] chegaria a Kps. */
export function fracoesPrecipitadas(analitos: { c: number; ksp: number }[], vInicial: number, cAg: number, v: number): number[] {
  const vt = vInicial + v;
  const t = analitos.map((a) => ({ t: (a.c * vInicial) / vt, ksp: a.ksp }));
  const a = agLivre(t, (cAg * v) / vt);
  return t.map((h) => (a > 0 ? 1 - Math.min(h.t, h.ksp / a) / h.t : 0));
}
