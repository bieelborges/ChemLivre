// ============================================================
// instrumental-clae-ec.ts — modelo puro do M21 da Instrumental (CLAE, eletroforese capilar e métodos acoplados). Sem tela: src/components/instrumental-clae-ec/ só LEEM daqui.
// Números: src/data/instrumental-clae-ec.json. REAPROVEITA o M19 (picos gaussianos, k, Rs, van Deemter, eluição com programa), o M20 (curvaAdaptativa)
// e a fração de ionização de analitica-atividade.ts (M7).
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 20 (p. 454–455, 470–473), Cap. 28 (p. 641–677; Tab. 28-2 e Exemplo 28-1, p. 657) e Cap. 30 (p. 687–702);
// Skoog-Fund8 Cap. 32 (Tab. 32.1, p. 991; Recuadro 32.1, p. 992–993; Tab. 32.3, p. 1005) e Cap. 33 (p. 1018–1019).
// Nomenclatura: o livro usa k' e C_E; aqui k e C_S (IUPAC 1993; Inst5, nota 6, p. 602). logkw, pKa, bandas espectrais, raios hidratados e m/z dos exemplos são DIDÁTICOS.
// ============================================================
import dados from '../data/instrumental-clae-ec.json';
import { fracoesDeProtonacao } from './analitica-atividade';
import {
  eluicaoComPrograma, resolucaoDePicos, vanDeemter, coeficientesEmpacotada, picoPorPratos, sinalTotal, densidadeNormal,
  type PicoGauss, type EtapaDePrograma, type ResultadoVanDeemter,
} from './instrumental-teoria-cromatografica';

export { fmt, cientifico, escala, marcas, densidadeNormal, aleatorioComSemente, curvaDoCromatograma } from './instrumental-teoria-cromatografica';
export { curvaAdaptativa } from './instrumental-cg';
export type { PicoGauss } from './instrumental-teoria-cromatografica';

export const DADOS = dados;
const RP = dados.fase_reversa;

// ---------- Polaridade da fase móvel e regra de P' (Inst5, p. 656–657) ----------
type IdSolvente = (typeof dados.solventes.lista)[number]['id'];
export const solvente = (id: string) => {
  const s = dados.solventes.lista.find((x) => x.id === id);
  if (!s) throw new Error(`solvente desconhecido: ${id}`);
  return s;
};
const UNIDADES_P_POR_DECADA = 2;

/** P' da mistura água + solvente orgânico, com φ = fração em volume do orgânico (Eq. 28-2, p. 656). */
export const polaridadeDaMistura = (phi: number, solventeId: IdSolvente | string = RP.solvente): number =>
  (1 - phi) * solvente('agua').P + phi * solvente(solventeId).P;

/** Inclinação S de log k contra φ pela regra de P': S = (P'água − P'solvente)/2 (exemplo nosso de uso; o livro dá só a regra aproximada, p. 656–657). */
export const inclinacaoS = (solventeId: IdSolvente | string = RP.solvente): number => (solvente('agua').P - solvente(solventeId).P) / UNIDADES_P_POR_DECADA;

export type ModoParticao = 'reversa' | 'normal';
/** k2 a partir de k1 quando P' vai de P1 a P2: reversa k2 = k1·10^((P2 − P1)/2); normal k2 = k1·10^((P1 − P2)/2) (Inst5, p. 656–657). */
export function kPorPolaridade(k1: number, P1: number, P2: number, modo: ModoParticao): number {
  const d = modo === 'reversa' ? P2 - P1 : P1 - P2;
  return k1 * 10 ** (d / UNIDADES_P_POR_DECADA);
}

/** Exemplo 28-1 (p. 657): k com tR e tM, e o k que se espera ao ir de 30 % para 73 % de metanol. */
export function exemplo281() {
  const e = dados.exemplo_28_1;
  const kInicial = (e.tR_min - e.tM_min) / e.tM_min;
  const P1 = polaridadeDaMistura(e.phi_inicial, 'meoh');
  const P2 = polaridadeDaMistura(e.phi_novo, 'meoh');
  return { kInicial, P1, P2, kNovo: kPorPolaridade(kInicial, P1, P2, 'reversa') };
}

/** Quem sai primeiro: reversa, o mais polar; normal, o menos polar (Inst5, p. 654–655, Fig. 28-14). `polaridade` maior = mais polar. */
export function ordemPorModo<T extends { id: string; polaridade: number }>(analitos: T[], modo: ModoParticao): string[] {
  const o = [...analitos].sort((a, b) => (modo === 'reversa' ? b.polaridade - a.polaridade : a.polaridade - b.polaridade));
  return o.map((a) => a.id);
}

// ---------- Retenção em fase reversa com pH ----------
export interface IonizavelRP { tipo: 'acido' | 'base'; pka: number }
export interface RetencaoRP { k: number; kNeutro: number; fracaoNeutra: number }

/**
 * log k = log kw − S·φ para a forma neutra; para ácido ou base fraca, k = kNeutro·(fN + fatorIon·(1 − fN)), com fN a fração neutra no pH.
 * fN vem de `fracoesDeProtonacao` (M7): [α0 = forma desprotonada, α1 = protonada]. Ácido neutro = α1; base neutra = α0.
 * logKw, S e fatorIon são parâmetros DIDÁTICOS declarados (LSS de Snyder & Dolan / modelo de Horváth: Chemistry LibreTexts).
 */
export function retencaoFaseReversa(logKw: number, S: number, phi: number, ion?: IonizavelRP | null, ph?: number): RetencaoRP {
  const kNeutro = 10 ** (logKw - S * phi);
  if (!ion || ph === undefined) return { k: kNeutro, kNeutro, fracaoNeutra: 1 };
  const [a0, a1] = fracoesDeProtonacao([10 ** -ion.pka], ph);
  const fN = ion.tipo === 'acido' ? a1 : a0;
  return { k: kNeutro * (fN + RP.fator_ion * (1 - fN)), kNeutro, fracaoNeutra: fN };
}

export type AnalitoRP = (typeof RP.analitos)[number];
export const analitoRP = (id: string): AnalitoRP => {
  const a = RP.analitos.find((x) => x.id === id);
  if (!a) throw new Error(`analito desconhecido: ${id}`);
  return a;
};

export type ModoEluicao = 'isocratico' | 'gradiente';
export interface ConfigCorrida { modo: ModoEluicao; phi: number; taxaPctMin: number; ph: number }
export const configPadrao = (): ConfigCorrida => ({ modo: 'isocratico', phi: RP.passos_phi[RP.padrao_phi_idx], taxaPctMin: RP.gradiente.taxas_pct_min[RP.gradiente.padrao_taxa_idx], ph: RP.passos_ph[RP.padrao_ph_idx] });

/** φ na coluna (aproximação: sem atraso do misturador) no instante t da corrida. */
export const phiNoTempo = (cfg: ConfigCorrida, tMin: number): number =>
  cfg.modo === 'isocratico' ? cfg.phi : Math.min(RP.gradiente.phi_final, cfg.phi + (cfg.taxaPctMin / 100) * Math.max(0, tMin));

/** k de um analito em φ e pH (uracila: 0, não retida). */
export function kDoAnalito(a: AnalitoRP, phi: number, ph: number, solventeId: string = RP.solvente): RetencaoRP {
  if (a.logkw === null) return { k: 0, kNeutro: 0, fracaoNeutra: 1 };
  return retencaoFaseReversa(a.logkw, inclinacaoS(solventeId), phi, (a.ionizavel as IonizavelRP | null) ?? null, ph);
}

export interface PicoCLAE extends PicoGauss {
  nome: string;
  k: number;
  kNaSaida: number;
  /** largura na base (4σ), em min */
  W: number;
  fracaoNeutra: number;
  /** φ de orgânico na coluna quando o pico sai */
  phiNaSaida: number;
}

/**
 * Cromatograma da mistura de analgésicos em C18. Isocrático: tR = tM(1 + k). Gradiente: a posição vem de `eluicaoComPrograma` (M19), com k mudando a cada passo
 * conforme φ(t); σ = tM(1 + k na saída)/√N (aproximação nossa, igual à do M19 e M20: ignora a compressão de banda). Tempos em min; áreas iguais.
 */
export function simularIsocraticoVsGradiente(cfg: ConfigCorrida = configPadrao()): PicoCLAE[] {
  const tM = RP.tM_min, G = RP.gradiente, dt = G.passo_integracao_min;
  const nPassos = cfg.modo === 'gradiente' && cfg.phi < G.phi_final ? Math.ceil((G.phi_final - cfg.phi) / (cfg.taxaPctMin / 100) / dt) : 0;
  return RP.analitos.map((a) => {
    const etapas: EtapaDePrograma[] = Array.from({ length: nPassos }, (_, i) => ({ k: kDoAnalito(a, phiNoTempo(cfg, (i + 0.5) * dt), cfg.ph).k, ateTm: ((i + 1) * dt) / tM }));
    const phiFim = phiNoTempo(cfg, nPassos * dt);
    const rFim = kDoAnalito(a, phiFim, cfg.ph);
    etapas.push({ k: rFim.k, ateTm: null });
    const r = eluicaoComPrograma(etapas);
    const tR = tM * r.tR;
    const sigma = (tM * (1 + r.kNaSaida)) / Math.sqrt(RP.n_pratos);
    const phiSaida = phiNoTempo(cfg, tR);
    return { id: a.id, nome: a.nome, tR, sigma, area: 1, k: r.kNaSaida, kNaSaida: r.kNaSaida, W: 4 * sigma, fracaoNeutra: kDoAnalito(a, phiSaida, cfg.ph).fracaoNeutra, phiNaSaida: phiSaida };
  });
}

/** Ids na ordem de saída. */
export const ordemDeSaida = (picos: PicoCLAE[]): string[] => [...picos].sort((a, b) => a.tR - b.tR).map((p) => p.id);
/** Resolução entre vizinhos, na ordem de saída (Eq. 26-20 do M19). */
export function resolucoesDosVizinhos(picos: PicoCLAE[]): number[] {
  const o = [...picos].sort((a, b) => a.tR - b.tR);
  return o.slice(1).map((p, i) => resolucaoDePicos(o[i].tR, p.tR, o[i].W, p.W));
}
/** Vizinhos com Rs abaixo de 1,5, como ["id–id", ...]. */
export function paresNaoResolvidos(picos: PicoCLAE[]): string[] {
  const o = [...picos].sort((a, b) => a.tR - b.tR);
  return resolucoesDosVizinhos(picos).flatMap((r, i) => (r < RP.limite_resolucao ? [`${o[i].id}–${o[i + 1].id}`] : []));
}
export const tempoDaCorrida = (picos: PicoCLAE[]): number => Math.max(...picos.map((p) => p.tR));

// ---------- Detector de arranjo de diodos: mapa tR × λ (Inst5, p. 650, Fig. 28-10) ----------
export const comprimentosDeOnda = (): number[] => {
  const L = dados.dad.lambda;
  return Array.from({ length: Math.round((L.max - L.min) / L.passo) + 1 }, (_, i) => L.min + i * L.passo);
};
/** Espectro (relativo) do composto em λ: soma de bandas gaussianas ILUSTRATIVAS (dados.dad.bandas). */
export function espectroDoComposto(id: string, lambda: number): number {
  const bandas = (dados.dad.bandas as Record<string, { c: number; w: number; a: number }[]>)[id] ?? [];
  return bandas.reduce((s, b) => s + b.a * Math.exp(-0.5 * ((lambda - b.c) / b.w) ** 2), 0);
}
/** Espectro de todos os compostos juntos no instante t (o que o DAD lê naquele ponto). */
export function espectroNoInstante(picos: PicoGauss[], t: number): number[] {
  return comprimentosDeOnda().map((l) => picos.reduce((s, p) => s + p.area * densidadeNormal(t, p.tR, p.sigma) * espectroDoComposto(p.id, l), 0));
}
const cosseno = (a: number[], b: number[]): number => {
  const ab = a.reduce((s, x, i) => s + x * b[i], 0);
  const na = Math.hypot(...a), nb = Math.hypot(...b);
  return na === 0 || nb === 0 ? 1 : ab / (na * nb);
};
/**
 * Pureza espectral do pico: cosseno entre os espectros medidos 1,5σ antes e 1,5σ depois do máximo. Pico puro: espectro sempre proporcional (cosseno 1).
 * Vizinho que sobrepõe contribui diferente na frente e atrás: cosseno cai (critério didático nosso; o livro só mostra o DAD gerando espectros, Fig. 28-10).
 */
export function purezaDoPico(picos: PicoGauss[], id: string): number {
  const p = picos.find((x) => x.id === id);
  if (!p) throw new Error(`pico desconhecido: ${id}`);
  return cosseno(espectroNoInstante(picos, p.tR - 1.5 * p.sigma), espectroNoInstante(picos, p.tR + 1.5 * p.sigma));
}
export const picoPuro = (picos: PicoGauss[], id: string): boolean => purezaDoPico(picos, id) >= dados.dad.limite_pureza;

export interface MapaDad { t: number[]; lambdas: number[]; z: number[][] }
/** Matriz intensidade (linhas = λ, colunas = tempo), normalizada pelo máximo do mapa. Cada coluna é a média de 5 pontos do seu intervalo (não perde picos estreitos). */
export function mapaDad(picos: PicoGauss[], t0: number, t1: number, nT: number): MapaDad {
  const lambdas = comprimentosDeOnda();
  const dt = (t1 - t0) / nT, SUB = 5;
  const t = Array.from({ length: nT }, (_, i) => t0 + dt * (i + 0.5));
  const z = lambdas.map((l) =>
    t.map((_, i) => {
      let soma = 0;
      for (let j = 0; j < SUB; j++) {
        const tt = t0 + dt * (i + (j + 0.5) / SUB);
        soma += picos.reduce((s, p) => s + p.area * densidadeNormal(tt, p.tR, p.sigma) * espectroDoComposto(p.id, l), 0);
      }
      return soma / SUB;
    }),
  );
  const max = Math.max(...z.flat(), 1e-12);
  return { t, lambdas, z: z.map((linha) => linha.map((v) => v / max)) };
}

// ---------- Alta pressão, partícula e detectores (Inst5, p. 641–651; Fund8, p. 989–991) ----------
export const diametrosDeParticula = (): number[] => dados.particula.diametros_um;
export function hDaColuna(dpUm: number, u: number): ResultadoVanDeemter {
  const c = coeficientesEmpacotada('liquido', dpUm);
  return vanDeemter(u, c.A, c.B, c.Cs, c.Cm);
}
/** Índice de refração da mistura água + orgânico por mistura linear em volume (aproximação nossa com os n_D da Tab. 28-2). */
export const indiceDeRefracaoDaMistura = (phi: number, solventeId: string = RP.solvente): number => (1 - phi) * solvente('agua').nD + phi * solvente(solventeId).nD;
/** Deriva da linha de base de um detector RI num gradiente de φ0 a φ1, em unidades da variação de n causada por um pico (exemplo nosso). */
export function derivaDoRI(phi0: number, phi1: number, solventeId: string = RP.solvente): { dn: number; vezesOPico: number } {
  const dn = indiceDeRefracaoDaMistura(phi1, solventeId) - indiceDeRefracaoDaMistura(phi0, solventeId);
  return { dn, vezesOPico: Math.abs(dn) / dados.detectores.ri_pico_dn };
}
export type EstadoGradiente = 'sim' | 'nao' | 'nao-citado';
export const detectorAceitaGradiente = (id: string): EstadoGradiente => {
  const d = dados.detectores.lista.find((x) => x.id === id);
  if (!d) throw new Error(`detector desconhecido: ${id}`);
  return d.gradiente as EstadoGradiente;
};

// ---------- Exclusão por tamanho (Inst5, p. 669–673) ----------
const SEC = dados.modos_clae.sec;
/** K entre 0 (excluída) e 1 (permeia tudo), pela reta de log M entre os limites de exclusão e permeação (exemplo nosso; a Fig. 28-27a é hipotética no livro). */
export function kPorMassa(M: number, Mexc: number = SEC.M_exclusao, Mperm: number = SEC.M_permeacao): number {
  const k = (Math.log10(Mexc) - Math.log10(M)) / (Math.log10(Mexc) - Math.log10(Mperm));
  return Math.min(1, Math.max(0, k));
}
/** Ve = V0 + K·Vi (Eq. 28-10, p. 671). */
export const volumeDeEluicaoSEC = (V0: number, Vi: number, K: number): number => V0 + K * Vi;
export const eluicaoSEC = (M: number): { K: number; Ve: number } => {
  const K = kPorMassa(M);
  return { K, Ve: volumeDeEluicaoSEC(SEC.V0, SEC.Vi, K) };
};
/** Ids na ordem de saída em SEC: a maior massa primeiro. */
export const ordemSEC = (analitos: { id: string; M: number }[] = SEC.analitos): string[] => [...analitos].sort((a, b) => eluicaoSEC(a.M).Ve - eluicaoSEC(b.M).Ve).map((a) => a.id);

// ---------- Eletroforese capilar (Inst5, p. 687–691, 701) ----------
const EC = dados.eletroforese;
const CARGA_ELEMENTAR = 1.602176634e-19; // C

/** Mobilidade eletroforética (cm² V⁻¹ s⁻¹, com sinal da carga) pela lei de Stokes: μ = z·e/(6π·η·r) (conta nossa; o livro dá só a proporcionalidade, p. 688). */
export function mobilidadeEletroforetica(z: number, raioNm: number): number {
  const eta = EC.viscosidade_cP * 1e-3; // Pa·s
  return ((z * CARGA_ELEMENTAR) / (6 * Math.PI * eta * raioNm * 1e-9)) * 1e4; // m² → cm²
}
const MU_EOF_8 = EC.eof_referencia.v_cm_min / 60 / EC.campo_V_cm;
/** Mobilidade do EOF (cm² V⁻¹ s⁻¹) rumo ao cátodo: 0 em pH ≤ 3 (silanol neutro), rampa até o valor do livro em pH 8 (Inst5, p. 689) e constante acima. */
export function mobilidadeEOF(ph: number): number {
  const f = (ph - EC.limiar_silanol_ph) / (EC.eof_referencia.ph - EC.limiar_silanol_ph);
  return MU_EOF_8 * Math.min(1, Math.max(0, f));
}
export interface MigracaoEC { vEletroforetica: number; vEOF: number; vAparente: number; tempoMigracao: number; chegaAoCatodo: boolean }
/**
 * v = (μe + μEOF)·E (Eq. 30-5, p. 690). Velocidades em cm/s com sinal (+ = rumo ao cátodo, onde fica o detector); tempo em min até o fim do capilar.
 * `comEOF = false` representa o capilar revestido (sem silanóis).
 */
export function velocidadeEletroforeseCapilar(cargaZ: number, raioHidratadoNm: number, phTampao: number, campoVcm: number = EC.campo_V_cm, comEOF = true, comprimentoCm: number = EC.comprimento_cm): MigracaoEC {
  const vEletroforetica = mobilidadeEletroforetica(cargaZ, raioHidratadoNm) * campoVcm;
  const vEOF = comEOF ? mobilidadeEOF(phTampao) * campoVcm : 0;
  const vAparente = vEletroforetica + vEOF;
  return { vEletroforetica, vEOF, vAparente, tempoMigracao: vAparente > 0 ? comprimentoCm / vAparente / 60 : Infinity, chegaAoCatodo: vAparente > 0 };
}
/** N = μV/(2D) = v·L/(2D) quando só a difusão longitudinal alarga a banda (Eq. 30-3, p. 688; vale para o EOF de perfil plano). */
export const pratosSoDifusao = (vAparenteCmS: number, comprimentoCm: number = EC.comprimento_cm, D: number = EC.D_cm2_s): number => (vAparenteCmS <= 0 ? 0 : (vAparenteCmS * comprimentoCm) / (2 * D));
/** Altura de prato do tubo aberto com perfil parabólico (bomba): H = 2D/u + r²u/(24D) (Eq. 28-1, p. 643, e termo B; o OCR da cópia bagunçou a Eq. 28-1). */
export const alturaPratoParabolica = (raioCm: number, u: number, D: number = EC.D_cm2_s): number => (2 * D) / u + (raioCm * raioCm * u) / (24 * D);
/** Com perfil plano (EOF) resta só a difusão: H = 2D/u. */
export const alturaPratoPlana = (u: number, D: number = EC.D_cm2_s): number => (2 * D) / u;
export interface ComparacaoPerfis { uCmS: number; HPlano: number; HParabolico: number; NPlano: number; NParabolico: number; razao: number }
/** Mesma velocidade média u e mesmo capilar: perfil plano (EOF) contra parabólico (pressão). */
export function compararPerfis(uCmS: number, comprimentoCm: number = EC.comprimento_cm, raioCm: number = EC.raio_capilar_um * 1e-4): ComparacaoPerfis {
  const HPlano = alturaPratoPlana(uCmS), HParabolico = alturaPratoParabolica(raioCm, uCmS);
  return { uCmS, HPlano, HParabolico, NPlano: comprimentoCm / HPlano, NParabolico: comprimentoCm / HParabolico, razao: HParabolico / HPlano };
}

export type AnaliToEC = (typeof EC.analitos)[number];
export interface PicoEC extends PicoGauss {
  nome: string;
  tipo: string;
  /** velocidade aparente (cm/s) com sinal */
  vAparente: number;
  N: number;
  /** false: o analito não passa pelo detector do cátodo */
  chega: boolean;
}
/**
 * Eletroferograma no pH dado. Íons: v = (μe + μEOF)E. Neutros: v = μEOF·E (todos juntos); com micelas de SDS (MECC) a velocidade é a média ponderada
 * pelo tempo na fase aquosa e na micela (conta nossa a partir da ideia do Inst5, p. 602 e 701). Sem EOF, neutros e ânions não chegam ao cátodo.
 */
export function eletroferograma(phTampao: number, opcoes: { eof?: boolean; micelas?: boolean } = {}): PicoEC[] {
  const eof = opcoes.eof ?? true, micelas = opcoes.micelas ?? false;
  const E = EC.campo_V_cm, L = EC.comprimento_cm;
  return EC.analitos.map((a) => {
    let vAp: number;
    if (a.tipo === 'ion') {
      vAp = velocidadeEletroforeseCapilar(a.z, a.r_nm, phTampao, E, eof).vAparente;
    } else {
      const vEOF = eof ? mobilidadeEOF(phTampao) * E : 0;
      const k = micelas ? (a as { k_micela: number }).k_micela : 0;
      const p = k / (1 + k);
      const vMic = vEOF * (1 + dados.eletroforese.micelas.mobilidade_relativa);
      vAp = (1 - p) * vEOF + p * vMic;
    }
    const chega = vAp > 1e-12;
    const N = pratosSoDifusao(vAp, L);
    const tR = chega ? L / vAp / 60 : Infinity;
    return { id: a.id, nome: a.nome, tipo: a.tipo, tR, sigma: chega ? tR / Math.sqrt(N) : 0, area: 1, vAparente: vAp, N, chega };
  });
}
/** Ids que chegam ao detector, na ordem de chegada. */
export const ordemDeChegadaEC = (picos: PicoEC[]): string[] => picos.filter((p) => p.chega).sort((a, b) => a.tR - b.tR).map((p) => p.id);

// ---------- ESI e MS/MS (Inst5, p. 454–455, 470–472; Fund8, p. 992–993) ----------
const ESI = dados.esi;
/** m/z de [M + zH]^z+: (M + z·mH)/z (conta nossa). */
export const mzDoIon = (M: number, z: number): number => (M + z * ESI.massa_h) / z;
/** Menor número de cargas para que o íon caiba no limite de m/z do quadrupolo (1 500, Inst5, p. 455). */
export const cargaMinimaParaQuadrupolo = (M: number, limite: number = ESI.limite_mz_quadrupolo): number => Math.ceil(M / (limite - ESI.massa_h));
export const cabeNoQuadrupolo = (mz: number): boolean => mz <= ESI.limite_mz_quadrupolo;

export type CompostoEsi = (typeof ESI.compostos)[number];
export const picosDaCLEM = (): (PicoGauss & { mz: number })[] => ESI.compostos.map((c) => ({ ...picoPorPratos(c.id, c.tR, c.N, c.area), mz: c.mz }));
/** Sinal somando todos os íons que chegam (o cromatograma 'de todos os íons'). */
export const sinalDeTodosOsIons = (t: number): number => sinalTotal(picosDaCLEM(), t);
/** Sinal de uma só massa selecionada em Q1 (Fund8, p. 992): só o composto de m/z igual contribui. */
export const sinalDaMassa = (mz: number, t: number): number => sinalTotal(picosDaCLEM().filter((p) => p.mz === mz), t);
/** Fragmentos (m/z, intensidade relativa) do precursor escolhido: exemplo nosso. */
export const fragmentosDoPrecursor = (mz: number) => ESI.compostos.find((c) => c.mz === mz)?.fragmentos ?? [];

// ---------- Mapa decisório CG × CLAE × EC (Fund8, Tab. 32.3, p. 1005) ----------
export type CasoMapa = (typeof dados.mapa_decisorio.casos)[number];
export type TecnicaMapa = 'cg' | 'clae' | 'ec';
export const casoDoMapa = (id: string): CasoMapa => {
  const c = dados.mapa_decisorio.casos.find((x) => x.id === id);
  if (!c) throw new Error(`caso desconhecido: ${id}`);
  return c;
};
export const aplicabilidade = (casoId: string, tec: TecnicaMapa): { estado: string; porque: string } => casoDoMapa(casoId)[tec];
/** Técnicas em que o caso tem estado 'sim' (aplicação direta). */
export const tecnicasDiretas = (casoId: string): TecnicaMapa[] => (['cg', 'clae', 'ec'] as TecnicaMapa[]).filter((t) => aplicabilidade(casoId, t).estado === 'sim');
