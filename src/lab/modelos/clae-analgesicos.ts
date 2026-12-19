// Modelo puro da bancada A-5: SPE C18 + CLAE-UV isocrática de paracetamol, cafeína e AAS num comprimido.
// Retenção (k por φ e pH), pratos e pKa vêm do M21 (src/lib/instrumental-clae-ec.ts, exemplo nosso); aqui só entram
// a escolha dos 3 analitos, os níveis de padrão, as áreas, a sobreposição de picos e a pressão. Números: clae-analgesicos.json.
import d from '../../data/lab/clae-analgesicos.json';
import eq from '../../data/equipamentos/clae-hplc.json';
import { analitoRP, DADOS as DADOS_RP, kDoAnalito, type AnalitoRP } from '../../lib/instrumental-clae-ec';
import { curvaDoCromatograma, picoPorPratos, resolucaoDePicos, sobreposicaoPct, type PicoGauss } from '../../lib/instrumental-teoria-cromatografica';
import { interpolarConcentracao, regressaoLinearMQO } from '../../lib/analitica-calibracao';

export const SIM = d.simulacao;
export const ANALITOS = SIM.analitos;
/** Nome curto de cada composto (para rótulos). */
export const CURTO: Record<string, string> = { paracetamol: 'paracetamol', cafeina: 'cafeína', aas: 'AAS' };
export type IdAnalito = (typeof ANALITOS)[number]['id'];
export const TM_MIN = DADOS_RP.fase_reversa.tM_min;
const M = eq.modelo;

export interface Condicoes { phi: number; ph: number; nPratos: number }
export interface PicoMedido { id: IdAnalito; nome: string; cor: string; tR: number; sigma: number; W: number; k: number; area: number; fracaoNeutra: number }

/** Concentração (µg/mL) de um analito no eluato injetado, para uma massa pesada e uma recuperação do SPE. */
export function cNoEluato(id: IdAnalito, mPesada_mg: number, recuperacao: number): number {
  const a = ANALITOS.find((x) => x.id === id)!;
  const mgNoPo = a.verdadeiro_mg * (mPesada_mg / SIM.massa_comprimido_mg);
  return (mgNoPo / SIM.volume_balao_mL) * (SIM.alicota_spe_mL / SIM.volume_eluicao_mL) * 1000 * recuperacao;
}
/** Concentração do padrão misto no nível dado (1 = 100%: o que o comprimido teria se tivesse o declarado). */
export function cPadrao(id: IdAnalito, nivel: number): number {
  const a = ANALITOS.find((x) => x.id === id)!;
  return nivel * (a.declarado_mg / SIM.volume_balao_mL) * (SIM.alicota_spe_mL / SIM.volume_eluicao_mL) * 1000;
}
/** Área verdadeira (mAU·min, unidade didática) de uma injeção de volume fixo. */
export const areaVerdadeira = (id: IdAnalito, c_ugmL: number) => ANALITOS.find((x) => x.id === id)!.fator_resposta * c_ugmL * (SIM.volume_injecao_uL / 20) * 0.01;

/** Posição e largura dos picos nas condições dadas (k de M21: log k = log kw − S·φ, com fração neutra pelo pH). */
export function posicoes(c: Condicoes): Omit<PicoMedido, 'area'>[] {
  return ANALITOS.map((a) => {
    const r = kDoAnalito(analitoRP(a.id) as AnalitoRP, c.phi, c.ph);
    const tR = TM_MIN * (1 + r.k);
    const sigma = tR / Math.sqrt(c.nPratos);
    return { id: a.id as IdAnalito, nome: a.nome, cor: a.cor, tR, sigma, W: 4 * sigma, k: r.k, fracaoNeutra: r.fracaoNeutra };
  });
}

/** Pico quase não retido (k baixo): sai colado à frente do solvente. */
export const naFrente = (p: { k: number }) => p.k < SIM.k_minimo_confiavel;

/** Resolução entre vizinhos, na ordem de saída. */
export function resolucoes(p: Pick<PicoMedido, 'tR' | 'W' | 'id'>[]): { a: string; b: string; Rs: number }[] {
  const o = [...p].sort((x, y) => x.tR - y.tR);
  return o.slice(1).map((q, i) => ({ a: o[i].id, b: q.id, Rs: resolucaoDePicos(o[i].tR, q.tR, o[i].W, q.W) }));
}
export const rsMinimo = (p: Pick<PicoMedido, 'tR' | 'W' | 'id'>[]) => Math.min(...resolucoes(p).map((r) => r.Rs));

/**
 * Áreas MEDIDAS (integração automática): cada pico recebe a fração `sobreposicaoPct(Rs)` do vizinho (a cauda de um entra na área do outro).
 * `concs` = µg/mL de cada analito no frasco injetado; `ruido` = desvio relativo, aplicado com `normal01`.
 */
export function integrar(c: Condicoes, concs: Partial<Record<IdAnalito, number>>, ruido: number, normal01: () => number): PicoMedido[] {
  const pos = posicoes(c);
  const verd = pos.map((p) => areaVerdadeira(p.id, concs[p.id] ?? 0));
  const ordem = pos.map((_, i) => i).sort((i, j) => pos[i].tR - pos[j].tR);
  const med = verd.map((a, i) => a * (1 + ruido * normal01()));
  for (let n = 0; n < ordem.length - 1; n++) {
    const i = ordem[n], j = ordem[n + 1];
    const f = sobreposicaoPct(resolucaoDePicos(pos[i].tR, pos[j].tR, pos[i].W, pos[j].W)) / 100;
    med[i] += f * verd[j];
    med[j] += f * verd[i];
  }
  pos.forEach((p, i) => { if (naFrente(p)) med[i] += SIM.vies_frente_solvente * verd[i]; });
  return pos.map((p, i) => ({ ...p, area: Math.max(0, med[i]) }));
}

/** Curva do cromatograma (tempo × sinal) com os picos nas condições dadas e o que está no frasco; sem frasco = linha de base. */
export function curva(c: Condicoes, concs: Partial<Record<IdAnalito, number>> | null, tMax: number, n = 300): { t: number; y: number }[] {
  if (!concs) return Array.from({ length: n }, (_, i) => ({ t: (i / (n - 1)) * tMax, y: 0 }));
  const picos: PicoGauss[] = posicoes(c).map((p) => picoPorPratos(p.id, p.tR, c.nPratos, areaVerdadeira(p.id, concs[p.id] ?? 0)));
  return curvaDoCromatograma(picos, 0, tMax, n);
}

/** Pressão da bomba (bar): ΔP = ΔP_ref · η(φ)/η_ref (vazão fixa em 1 mL/min). `sujo` = sem filtrar. */
export function pressaoBar(phi: number, sujo: boolean, injecoesSujas = 0): number {
  const eta = M.eta.agua * (1 - phi) + M.eta.organico * phi + M.eta.mistura * phi * (1 - phi);
  return M.dP_ref_bar * (eta / M.eta_ref_mPa_s) * (sujo ? SIM.pressao_base_sujo * (1 + SIM.pressao_sobe_por_injecao * injecoesSujas) : 1);
}
export const PRESSAO_CORTE = d.reagentes.pressao_trabalho_bar.valor;

/** Tempo até o último pico sair (min); a corrida dura isso + 20%. */
export const tempoDeCorrida = (p: Pick<PicoMedido, 'tR'>[]) => Math.max(...p.map((x) => x.tR)) * 1.2;

export interface RetaAnalito { id: IdAnalito; nome: string; m: number; b: number; r2: number; cUgmL: number; mgPorComprimido: number; declarado: number; verdadeiro: number; erroPct: number; desvioDoDeclaradoPct: number }
/** Reta área × µg/mL dos 3 níveis do padrão e teor da amostra (mg por comprimido). */
export function resultadoDoAnalito(id: IdAnalito, padroes: { nivel: number; area: number }[], areaAmostra: number, mPesada_mg: number): RetaAnalito {
  const a = ANALITOS.find((x) => x.id === id)!;
  const reta = regressaoLinearMQO(padroes.map((p) => cPadrao(id, p.nivel)), padroes.map((p) => p.area));
  const { c } = interpolarConcentracao(reta, areaAmostra);
  const mgPorComprimido = (c / 1000) * (SIM.volume_eluicao_mL / SIM.alicota_spe_mL) * SIM.volume_balao_mL * (SIM.massa_comprimido_mg / mPesada_mg);
  return {
    id, nome: a.nome, m: reta.m, b: reta.b, r2: reta.r2, cUgmL: c, mgPorComprimido, declarado: a.declarado_mg, verdadeiro: a.verdadeiro_mg,
    erroPct: (Math.abs(mgPorComprimido - a.verdadeiro_mg) / a.verdadeiro_mg) * 100,
    desvioDoDeclaradoPct: ((mgPorComprimido - a.declarado_mg) / a.declarado_mg) * 100,
  };
}
