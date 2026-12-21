// ============================================================
// instrumental-absorcao-atomica.ts — modelo puro do M17 da Instrumental (absorção atômica: chama e forno de grafite).
// Sem tela: os componentes de src/components/instrumental-absorcao-atomica/ só LEEM daqui.
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 8 (larguras de linha p. 185–187, Ex. 8-1 p. 186; Boltzmann Eq. 8-1 e Ex. 8-2 p. 188) e
// Cap. 9 (chamas Tab. 9-1 p. 195; perfis Fig. 9-3 e 9-4 p. 196; forno p. 197–199; HCL e Fig. 9-10 p. 201–202; modulação p. 202–204;
// fundo p. 204–206; interferências p. 206–209; Tab. 9-3 p. 211); Skoog-Fund8 Cap. 28 (programa do forno p. 865; vapor frio p. 878–879).
// Números: src/data/instrumental-absorcao-atomica.json.
// Dedução NOSSA (o livro só descreve): a integral numérica da transmissão sobre a janela espectral; a largura Doppler a partir de
// Maxwell–Boltzmann; as curvas dos perfis de chama; o modelo de ionização por ação das massas com constantes ilustrativas.
// ============================================================
import dados from '../data/instrumental-absorcao-atomica.json';
import { regressaoLinearMQO } from './analitica-calibracao';
import { aleatorioComSemente } from './analitica-estatistica';

export { fmt, cientifico } from './analitica-atividade';
export { escala, marcas } from '../components/analitica-calibracao/escala';
export { regressaoLinearMQO, aleatorioComSemente };

export const DADOS = dados;
const LN10 = Math.LN10;
const HC_K_CM_K = 1.438777; // hc/k em cm·K (CODATA)
const C_M_S = 2.99792458e8;

// ---------- Boltzmann (Inst5, Eq. 8-1 e Ex. 8-2, p. 188); a mesma razão serve ao M18 (emissão) ----------
/** N1/N0 = (g1/g0)·exp(−hc/(λ·k·T)), λ em nm. */
export const razaoBoltzmannExcitados = (lambdaNm: number, tK: number, g1SobreG0 = 1): number =>
  g1SobreG0 * Math.exp((-HC_K_CM_K * (1e7 / lambdaNm)) / tK);

// ---------- larguras de linha (Inst5, p. 185–187) ----------
/** Largura natural pelo princípio da incerteza como no Ex. 8-1 (p. 186): Δν ≈ 1/τ e Δλ = λ²·Δν/c. Devolve nm. */
export const larguraNaturalNm = (tauS: number, lambdaNm: number): number => ((lambdaNm * 1e-9) ** 2 * (1 / tauS)) / C_M_S * 1e9;
/** Largura Doppler (a meia altura) de um gás a T: Δλ = λ·7,162×10⁻⁷·√(T/M), M em g/mol. Dedução NOSSA (o livro só descreve, p. 186–187). */
export const larguraDopplerNm = (lambdaNm: number, tK: number, massaAtomica: number): number => lambdaNm * 7.1623e-7 * Math.sqrt(tK / massaAtomica);

// ---------- princípio de Walsh: fonte contínua × lâmpada de cátodo oco (Inst5, p. 201, Fig. 9-10) ----------
/** Perfil de absorção gaussiano de largura (a meia altura) w, pico 1. */
export const perfilDaLinha = (x: number, w: number): number => Math.exp((-4 * Math.LN2 * x * x) / (w * w));

export interface AbsorbanciaAparente { aparente: number; fracaoAbsorvida: number; razao: number }
/**
 * Fonte que ilumina uma janela espectral RETANGULAR e plana de largura W (fenda do monocromador com lâmpada contínua, ou a linha
 * estreita da HCL), centrada na linha de absorção atômica gaussiana de largura w e absorbância de pico `aPico`.
 * T = 1 − (1/W)·∫(1 − 10^(−aPico·s(λ)))dλ; A_aparente = −log10(T). A integral só cobre ±6σ da linha (fora, s ≈ 0).
 */
export function absorbanciaAparenteFonteContinuaVsHCL(larguraLinhaAtomicaNm: number, larguraFonteOuFendaNm: number, picoAbsorbanciaReal: number): AbsorbanciaAparente {
  const w = larguraLinhaAtomicaNm, W = larguraFonteOuFendaNm;
  const sigma = w / (2 * Math.sqrt(2 * Math.LN2));
  const L = Math.min(W / 2, 6 * sigma);
  const N = 800, dx = (2 * L) / N;
  let absorvido = 0;
  for (let i = 0; i < N; i++) {
    const x = -L + (i + 0.5) * dx;
    absorvido += 1 - 10 ** (-picoAbsorbanciaReal * perfilDaLinha(x, w));
  }
  const fracaoAbsorvida = (absorvido * dx) / W;
  const aparente = -Math.log10(1 - fracaoAbsorvida);
  return { aparente, fracaoAbsorvida, razao: picoAbsorbanciaReal === 0 ? 1 : aparente / picoAbsorbanciaReal };
}
/** Curva A_aparente × A_real (proporcional à concentração) e seu ajuste linear (M2). Sensibilidade = inclinação do ajuste. */
export function curvaDeCalibracaoAparente(larguraLinhaNm: number, larguraJanelaNm: number, aReais: number[]) {
  const aparentes = aReais.map((a) => absorbanciaAparenteFonteContinuaVsHCL(larguraLinhaNm, larguraJanelaNm, a).aparente);
  const ajuste = regressaoLinearMQO(aReais, aparentes);
  return { aReais, aparentes, ajuste };
}
/** Sensibilidade relativa no limite de baixa absorbância: A_aparente/A_real quando A_real → 0 (A = 0,01). */
export const sensibilidadeRelativa = (larguraLinhaNm: number, larguraJanelaNm: number): number =>
  absorbanciaAparenteFonteContinuaVsHCL(larguraLinhaNm, larguraJanelaNm, 0.01).razao;

// ---------- modulação da fonte (Inst5, p. 202–204, Fig. 9-13) ----------
/** Sem modulação: a emissão E da chama (relativa a P0) soma-se à luz transmitida. A = −log10(10^(−A_real) + E); em E = 0 vale A_real. */
export const absorbanciaSemModulacao = (aReal: number, emissaoRel: number): number => -Math.log10(10 ** -aReal + emissaoRel);
/** Com modulação e filtro passa-alta (ou lock-in): só a parte alternada da lâmpada chega à conta, então a emissão contínua sai. */
export const absorbanciaModulada = (aReal: number, _emissaoRel: number): number => aReal;

// ---------- correção de fundo (Inst5, Seção 9C-1, p. 204–206) ----------
/** A_atômica = A_HCL − A_D₂ (Fig. 9-14, p. 205). */
export const correcaoFundoDeuterio = (sinalHCL: number, sinalD2: number): number => sinalHCL - sinalD2;
export interface SinaisDeCorrecao { hcl: number; d2: number; corrigida: number; erro: number }
/**
 * HCL (linha estreita) mede átomos + fundo; a lâmpada de D₂ através da fenda larga mede o fundo e só uma fração mínima dos átomos
 * (a mesma integral do princípio de Walsh). Fundo suposto plano na janela (nossa simplificação).
 */
export function sinaisDeCorrecaoD2(aAtomo: number, aFundo: number, larguraLinhaNm = DADOS.larguras_de_linha.linha_atomica_exemplo_nm, larguraFendaNm = 0.2, larguraHclNm = DADOS.larguras_de_linha.linha_hcl_exemplo_nm): SinaisDeCorrecao {
  const hcl = absorbanciaAparenteFonteContinuaVsHCL(larguraLinhaNm, larguraHclNm, aAtomo).aparente + aFundo;
  const d2 = absorbanciaAparenteFonteContinuaVsHCL(larguraLinhaNm, larguraFendaNm, aAtomo).aparente + aFundo;
  const corrigida = correcaoFundoDeuterio(hcl, d2);
  return { hcl, d2, corrigida, erro: corrigida - aAtomo };
}
/** Efeito Zeeman (Inst5, p. 205–206): meio-ciclo paralelo mede átomos + fundo; meio-ciclo perpendicular mede só o fundo. */
export function absorbanciaZeeman(aAtomo: number, aFundo: number) {
  const paralelo = aAtomo + aFundo, perpendicular = aFundo;
  return { paralelo, perpendicular, corrigida: paralelo - perpendicular };
}
/** Desdobramento simples: linha central p com o dobro da absorbância de cada satélite s; soma = linha original (p. 205). */
export const pesosZeeman: readonly number[] = DADOS.fundo.zeeman_pesos;

// ---------- chamas (Inst5, Tab. 9-1, p. 195; Fig. 9-4, p. 196) ----------
export type ChamaTab = (typeof DADOS.chamas_tab_9_1.itens)[number];
export const chamaPorId = (id: string): ChamaTab => {
  const c = DADOS.chamas_tab_9_1.itens.find((x) => x.id === id);
  if (!c) throw new Error(`chama desconhecida: ${id}`);
  return c;
};
export const temperaturaMediaChama = (c: ChamaTab): number => (c.t_min_c + c.t_max_c) / 2;
/** Há flashback se o fluxo da mistura não excede a velocidade de queima (p. 195). */
export const chamaVoltaAoQueimador = (fluxoCmS: number, velocidadeQueimaCmS: number): boolean => fluxoCmS <= velocidadeQueimaCmS;
/** Perfil qualitativo de absorbância × altura h (0 = queimador, 1 = topo): f = (1 − e^(−h/h1))·e^(−h/h2), normalizado a 1 no máximo. NOSSO. */
export function perfilAbsorbanciaChama(id: string, h: number): number {
  const e = DADOS.perfis_chama.elementos.find((x) => x.id === id);
  if (!e) throw new Error(`elemento desconhecido: ${id}`);
  const f = (t: number) => (1 - Math.exp(-t / e.h1)) * Math.exp(-t / e.h2);
  let maximo = 0;
  for (let i = 0; i <= 200; i++) maximo = Math.max(maximo, f(i / 200));
  return f(h) / maximo;
}
export function alturaDoMaximo(id: string): number {
  let melhor = 0, h = 0;
  for (let i = 0; i <= 400; i++) { const v = perfilAbsorbanciaChama(id, i / 400); if (v > melhor + 1e-12) { melhor = v; h = i / 400; } }
  return h;
}

// ---------- forno de grafite (Inst5, p. 197–199; Fund8, p. 865) ----------
export interface EtapaDoForno { id: string; rotulo: string; inicio: number; fim: number; tMin: number | null; tMax: number | null }
/** As 4 etapas em fila no tempo (duração de cada uma em s; ver `fonte` de cada etapa no JSON). */
export function programaDoForno(): EtapaDoForno[] {
  let t = 0;
  return DADOS.forno_grafite.etapas.map((e) => {
    const etapa = { id: e.id, rotulo: e.rotulo, inicio: t, fim: t + e.duracao_s, tMin: e.t_min_c, tMax: e.t_max_c };
    t += e.duracao_s;
    return etapa;
  });
}
/** Quantas vezes o átomo fica mais tempo na zona óptica no forno que na chama (≥ 1 s contra ≈ 10⁻⁴ s). */
export const razaoDeResidencia = (): number => DADOS.forno_grafite.residencia_forno_s / DADOS.forno_grafite.residencia_chama_s;
export type LinhaLOD = (typeof DADOS.comparativo_faas_gfaa.itens)[number];
export const razaoDeLOD = (l: LinhaLOD): number => l.faas / l.gfaa;
export function faixaDasRazoesDeLOD(): { min: number; max: number } {
  const r = DADOS.comparativo_faas_gfaa.itens.map(razaoDeLOD);
  return { min: Math.min(...r), max: Math.max(...r) };
}

// ---------- interferências químicas e ionização (Inst5, p. 206–209) ----------
export type ElementoInterf = 'Ca' | 'Sr';
export type MisturaChama = 'ar-acetileno' | 'n2o-acetileno';
const I = DADOS.interferencias;
/** Grau de ionização α em M ⇌ M⁺ + e⁻ (Eq. 9-1): α(α + s)/(1 − α) = k, s = excesso de elétrons do supressor (relativo ao metal). */
export const grauDeIonizacao = (k: number, s: number): number => (-(s + k) + Math.sqrt((s + k) ** 2 + 4 * k)) / 2;
export interface ResultadoInterferencia { fracaoLivre: number; fracaoEmComposto: number; fracaoIonizada: number; alfa: number; fatorVolatil: number }
/**
 * Fração de átomos livres M⁰ no caminho óptico. MODELO QUALITATIVO: só o patamar de 30 a 50 % (fosfato no Ca, p. 206), o
 * sentido dos efeitos (liberador, temperatura, supressor) e a Tab. 9-2 (p. 209, conferida via PDF) são do livro; os números restantes da simulação são ilustrações nossas.
 * Fosfato só afeta o Ca; `razaoAnionMetal` é a razão fosfato/Ca (a queda é linear até 0,5 e depois nivela).
 */
export function interferenciaQuimicaEIonizacao(elemento: ElementoInterf, misturaChama: MisturaChama, temLantanio: boolean, temPotassio: boolean, razaoAnionMetal: number = I.razao_plato): ResultadoInterferencia {
  const avanco = Math.min(Math.max(razaoAnionMetal, 0) / I.razao_plato, 1);
  const piso = misturaChama === 'n2o-acetileno' ? I.n2o_sem_liberador_ilustracao : I.patamar_ilustracao;
  const fatorVolatil = elemento === 'Ca' && !temLantanio ? 1 - (1 - piso) * avanco : 1;
  const alfa = grauDeIonizacao(misturaChama === 'n2o-acetileno' ? I.ionizacao_k.n2o : I.ionizacao_k.ar, temPotassio ? I.ionizacao_eletrons_supressor : 0);
  return { fracaoLivre: fatorVolatil * (1 - alfa), fracaoEmComposto: 1 - fatorVolatil, fracaoIonizada: fatorVolatil * alfa, alfa, fatorVolatil };
}
