// Modelo puro da bancada A-6a: fluoreto com eletrodo íon-seletivo de LaF₃ e TISAB.
// Eq. 23-16 (E = L − S·log a(F⁻)), γ de Debye–Hückel, HF abaixo de pH 5, OH⁻ como interferente acima de pH 8
// (Nikolsky–Eisenman) e Al³⁺ prendendo F⁻ sem o TISAB. Números em src/data/lab/fluoreto-ise.json (escolhas didáticas lá).
import d from '../../data/lab/fluoreto-ise.json';
import { gammaDebyeHuckel } from '../../lib/analitica-atividade';
import { atividadeAparente } from '../../lib/instrumental-potenciometria';
import { regressaoLinearMQO } from '../../lib/analitica-calibracao';

export const SIM = d.simulacao;
export const MM_F = d.reagentes.massa_molar_F_g_mol.valor;
const S_NERNST = d.reagentes.inclinacao_nernst_mV.valor;
const KA_HF = d.reagentes.ka_HF.valor;
const K_F_OH = d.reagentes.k_F_OH.valor;
const ALFA_F = d.reagentes.alfa_F_nm.valor;
const KW = 1e-14;

export type Solucao = 'p01' | 'p1' | 'p10' | 'amostra';
export type Diluente = 'nenhum' | 'agua' | 'tisab';
export type AjustePh = 'nenhum' | 'acido' | 'basico';
export interface Bequer { solucao: Solucao | null; diluente: Diluente; ajuste: AjustePh }

export const PADROES: { id: Solucao; mgL: number }[] = [
  { id: 'p01', mgL: SIM.padroes_mg_L[0] },
  { id: 'p1', mgL: SIM.padroes_mg_L[1] },
  { id: 'p10', mgL: SIM.padroes_mg_L[2] },
];
export const mgLParaMolL = (c: number) => c / 1000 / MM_F;
/** teor original (mg/L) da solução do frasco */
export const teorOriginal = (s: Solucao): number => (s === 'amostra' ? SIM.cx_verdadeiro_mg_L : PADROES.find((p) => p.id === s)!.mgL);

/** fração de diluição na célula: volume da alíquota / volume total */
export const fatorDiluicao = (diluente: Diluente) => (diluente === 'nenhum' ? 1 : SIM.volume_alicota_mL / (SIM.volume_alicota_mL + SIM.volume_diluente_mL));

export interface Detalhe {
  pH: number; mu: number; gamma: number;
  /** frações do F⁻ total: livre, HF, preso ao Al */
  livre: number; hf: number; al: number;
  aF: number; aOH: number;
  /** peso do OH⁻ no sinal (0 a 1) */
  pesoOH: number;
  cCelulaMolL: number;
}

/** pH da célula: o TISAB tampona; sem ele vale o pH natural da solução ou o ajuste feito */
export function phDaCelula(b: Bequer): number {
  if (b.diluente === 'tisab') return SIM.ph_tisab;
  if (b.ajuste === 'acido') return SIM.ph_acido;
  if (b.ajuste === 'basico') return SIM.ph_basico;
  return b.solucao === 'amostra' ? SIM.ph_amostra : SIM.ph_padrao;
}

/** força iônica da célula (mol/L): com TISAB vale a do TISAB; sem, a da solução diluída */
export function muDaCelula(b: Bequer): number {
  if (b.diluente === 'tisab') return SIM.mu_tisab_celula_mol_L;
  const f = fatorDiluicao(b.diluente);
  const muSol = b.solucao === 'amostra' ? SIM.mu_amostra_mol_L : mgLParaMolL(teorOriginal(b.solucao!)) + 1e-4;
  return muSol * f;
}

export function detalheDaCelula(b: Bequer): Detalhe {
  const pH = phDaCelula(b);
  const mu = muDaCelula(b);
  const gamma = gammaDebyeHuckel(-1, ALFA_F, mu).gamma;
  const h = 10 ** -pH;
  const hfFrac = h / (h + KA_HF);
  const alFrac = b.solucao === 'amostra' && SIM.amostra_tem_al && b.diluente !== 'tisab' ? 1 - SIM.fracao_F_livre_com_Al_sem_tisab : 0;
  const livre = (1 - alFrac) * (1 - hfFrac);
  const cTotal = mgLParaMolL(teorOriginal(b.solucao!)) * fatorDiluicao(b.diluente);
  const aF = gamma * cTotal * livre;
  const aOH = (KW / h) * gammaDebyeHuckel(-1, ALFA_F, mu).gamma;
  const ap = atividadeAparente(aF, -1, [{ aB: aOH, zB: -1, kAB: K_F_OH }]);
  return { pH, mu, gamma, livre, hf: (1 - alFrac) * hfFrac, al: alFrac, aF, aOH, pesoOH: (ap - aF) / ap, cCelulaMolL: cTotal };
}

/** E (mV) em equilíbrio, sem ruído: E = L − S·eficiência·log a_ap */
export function potencialFinal(b: Bequer): number {
  const det = detalheDaCelula(b);
  const ap = det.aF * (1 / (1 - det.pesoOH));
  return SIM.L_mV - S_NERNST * SIM.eficiencia_inclinacao * Math.log10(ap);
}

/** E(t): vai do potencial anterior ao final com constante de tempo τ (resposta de primeira ordem) */
export function potencialNoTempo(ePrev: number, eFinal: number, t_s: number, agitando: boolean): number {
  const tau = SIM.tau_s * (agitando ? 1 : SIM.fator_sem_agitacao);
  return eFinal + (ePrev - eFinal) * Math.exp(-t_s / tau);
}
export const tempoEstavel = (agitando: boolean) => SIM.estavel_apos_tau * SIM.tau_s * (agitando ? 1 : SIM.fator_sem_agitacao);

export interface PontoCal { mgL: number; E: number }
export interface Reta { m: number; b: number; r2: number; eficienciaPct: number }
export function ajustarReta(p: PontoCal[]): Reta {
  const r = regressaoLinearMQO(p.map((x) => Math.log10(x.mgL)), p.map((x) => x.E));
  return { m: r.m, b: r.b, r2: r.r2, eficienciaPct: (Math.abs(r.m) / S_NERNST) * 100 };
}
/** teor original (mg/L) lido na reta */
export const lerNaReta = (r: Reta, E: number): number => 10 ** ((E - r.b) / r.m);
export const erroPct = (c: number) => (Math.abs(c - SIM.cx_verdadeiro_mg_L) / SIM.cx_verdadeiro_mg_L) * 100;
export const emJanelaDePh = (pH: number) => pH >= 5 && pH <= 8;

/** frações α(F⁻ livre, HF) × pH, para o quadro da janela de pH */
export const fracaoLivrePorPh = (pH: number) => KA_HF / (KA_HF + 10 ** -pH);
