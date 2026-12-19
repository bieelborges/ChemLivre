// Modelo puro da bancada A-6b: Cd²⁺, Pb²⁺ e Cu²⁺ por DPASV com adição de padrão.
// Altura do pico ∝ tempo de deposição × concentração (Inst5 p. 590), O₂ dissolvido como fundo e ruído,
// repouso e agitação como ruído convectivo. Números em src/data/lab/metais-asv.json (escolhas didáticas lá).
import d from '../../data/lab/metais-asv.json';
import { regressaoLinearMQO } from '../../lib/analitica-calibracao';
import { picoGaussiano } from '../../lib/instrumental-voltametria';
import { normal } from './instrumento';

export const SIM = d.simulacao;
export type Metal = 'cd' | 'pb' | 'cu';
export const METAIS: { id: Metal; nome: string; simbolo: string; ePico: number; sens: number; verdadeiro: number; cor: string }[] = [
  { id: 'cd', nome: 'cádmio', simbolo: 'Cd²⁺', ePico: d.reagentes.potencial_de_pico_V.cd.valor, sens: SIM.sensibilidade_uA_por_ppb_60s.cd, verdadeiro: SIM.verdadeiro_ppb.cd, cor: 'var(--aviso)' },
  { id: 'pb', nome: 'chumbo', simbolo: 'Pb²⁺', ePico: d.reagentes.potencial_de_pico_V.pb.valor, sens: SIM.sensibilidade_uA_por_ppb_60s.pb, verdadeiro: SIM.verdadeiro_ppb.pb, cor: 'var(--destaque)' },
  { id: 'cu', nome: 'cobre', simbolo: 'Cu²⁺', ePico: d.reagentes.potencial_de_pico_V.cu.valor, sens: SIM.sensibilidade_uA_por_ppb_60s.cu, verdadeiro: SIM.verdadeiro_ppb.cu, cor: 'var(--erro)' },
];
export const metal = (id: Metal) => METAIS.find((m) => m.id === id)!;

/** concentração (ppb) de cada metal na célula depois de k adições do padrão misto */
export function ppbNaCelula(m: Metal, k: number): number {
  const v0 = SIM.volume_celula_mL;
  const vs = SIM.volume_adicao_mL * k;
  return (metal(m).verdadeiro * v0 + SIM.padrao_misto_ppb * vs) / (v0 + vs);
}
/** ppb acrescentados pelo padrão, em relação ao volume original (eixo x da adição de padrão) */
export const ppbAdicionado = (k: number) => (SIM.padrao_misto_ppb * SIM.volume_adicao_mL * k) / SIM.volume_celula_mL;
/** fator que devolve a corrente à da solução não diluída */
export const fatorDiluicao = (k: number) => (SIM.volume_celula_mL + SIM.volume_adicao_mL * k) / SIM.volume_celula_mL;

/** altura verdadeira do pico (µA): ∝ c · t_dep, e menor sem agitação na deposição */
export const alturaVerdadeira = (m: Metal, k: number, tdepS: number, agitada: boolean): number =>
  metal(m).sens * ppbNaCelula(m, k) * (tdepS / 60) * (agitada ? 1 : SIM.fator_agitacao_ausente);

export interface CondicoesVarredura {
  k: number; tdepS: number; deposicaoAgitada: boolean;
  /** fração de O₂ que restou (0 a 1) */
  o2: number; repousou: boolean; agitadaNaVarredura: boolean;
}
export interface Voltamograma { E: number[]; i: number[] }

export function voltamograma(c: CondicoesVarredura, aleatorio: () => number): Voltamograma {
  const [e0, e1] = SIM.janela_varredura_V;
  const n = Math.round((e1 - e0) / SIM.passo_V) + 1;
  const sd = SIM.ruido_uA
    + c.o2 * SIM.o2_ruido_uA
    + (c.repousou ? 0 : SIM.ruido_uA * (SIM.fator_ruido_sem_repouso - 1))
    + (c.agitadaNaVarredura ? SIM.ruido_uA * (SIM.fator_ruido_agitada - 1) : 0);
  const E: number[] = [];
  const i: number[] = [];
  for (let j = 0; j < n; j++) {
    const e = e0 + j * SIM.passo_V;
    let v = SIM.base_uA + SIM.inclinacao_base_uA_por_V * (e - e0) + c.o2 * SIM.o2_base_uA * Math.exp(-(e - e0) / 0.35);
    for (const m of METAIS) v += picoGaussiano(e, m.ePico, alturaVerdadeira(m.id, c.k, c.tdepS, c.deposicaoAgitada), SIM.largura_pico_V);
    E.push(e);
    i.push(v + normal(aleatorio) * sd);
  }
  return { E, i };
}

const media = (v: number[]) => v.reduce((a, x) => a + x, 0) / v.length;
/** altura (µA) de cada pico acima da linha de base traçada entre as bordas da janela de ±0,08 V */
export function medirAlturas(v: Voltamograma): Record<Metal, number> {
  const out = {} as Record<Metal, number>;
  for (const m of METAIS) {
    const idx = v.E.map((e, j) => ({ e, j })).filter((x) => Math.abs(x.e - m.ePico) <= 0.08);
    const bordaE = idx.slice(0, 3).map((x) => x.j);
    const bordaD = idx.slice(-3).map((x) => x.j);
    const eE = media(bordaE.map((j) => v.E[j])), iE = media(bordaE.map((j) => v.i[j]));
    const eD = media(bordaD.map((j) => v.E[j])), iD = media(bordaD.map((j) => v.i[j]));
    let h = -Infinity;
    for (const { e, j } of idx) h = Math.max(h, v.i[j] - (iE + ((iD - iE) * (e - eE)) / (eD - eE)));
    out[m.id] = Math.max(0, h);
  }
  return out;
}

export interface Corrida { k: number; tdepS: number; alturas: Record<Metal, number>; v: Voltamograma }
export interface TeorMetal { id: Metal; m: number; b: number; r2: number; ppb: number; erroPct: number }
/** adição de padrão por metal: y = h·(V₀+Vs)/V₀ contra ppb adicionado; c = b/m */
export function calcularTeores(corridas: Corrida[]): TeorMetal[] {
  const ord = [...corridas].sort((a, b) => a.k - b.k);
  return METAIS.map((mt) => {
    const x = ord.map((c) => ppbAdicionado(c.k));
    const y = ord.map((c) => c.alturas[mt.id] * fatorDiluicao(c.k));
    const r = regressaoLinearMQO(x, y);
    const ppb = r.b / r.m;
    return { id: mt.id, m: r.m, b: r.b, r2: r.r2, ppb, erroPct: (Math.abs(ppb - mt.verdadeiro) / mt.verdadeiro) * 100 };
  });
}
/** o2 restante depois de purgar t segundos com N₂ borbulhando */
export const o2Depois = (o2: number, tS: number) => o2 * Math.exp(-tS / SIM.tau_purga_s);
