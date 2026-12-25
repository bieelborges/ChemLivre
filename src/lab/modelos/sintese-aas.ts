// ============================================================
// sintese-aas.ts — modelo PURO da bancada O-2 (síntese do AAS).
// Estequiometria (limitante, massa teórica, rendimento), composição do
// sólido (fração de ácido salicílico que sobra), teste de FeCl3, ponto de
// fusão e espectro IV esquemático. Sem Svelte nem Three.js.
// Dados: src/data/lab/sintese-aas-bancada.json.
// ============================================================
import d from '../../data/lab/sintese-aas-bancada.json';

const R = d.reagentes;
const S = d.simulacao;
export const MM = { sa: R.acido_salicilico.M_g_mol, anidrido: R.anidrido_acetico.M_g_mol, aas: R.aas.M_g_mol, acetico: R.acido_acetico.M_g_mol };
export const RHO_ANIDRIDO = R.anidrido_acetico.densidade_g_mL;
export const PF_AAS = R.aas.pf_C;
export const PF_SA = R.acido_salicilico.pf_C;

export interface Teorico { nSa: number; nAnidrido: number; limitante: 'ácido salicílico' | 'anidrido acético'; nProduto: number; teorico_g: number; excesso: number }

/** Reação 1 : 1. n em mol. */
export function teoricoSintese(mSa_g: number, vAnidrido_mL: number): Teorico {
  const nSa = mSa_g / MM.sa;
  const nAnidrido = (vAnidrido_mL * RHO_ANIDRIDO) / MM.anidrido;
  const limSa = nSa <= nAnidrido;
  const nProduto = Math.min(nSa, nAnidrido);
  return { nSa, nAnidrido, limitante: limSa ? 'ácido salicílico' : 'anidrido acético', nProduto, teorico_g: nProduto * MM.aas, excesso: nAnidrido / nSa };
}

export const rendimento = (obtido_g: number, teorico_g: number) => (teorico_g > 0 ? (100 * obtido_g) / teorico_g : 0);

/** Economia atômica (%) da acetilação: M(AAS) / [M(SA) + M(anidrido)]. */
export const economiaAtomica = () => (100 * MM.aas) / (MM.sa + MM.anidrido);

export interface CondicoesReacao { catalisador: boolean; banho_C: number; erlenmeyerSeco: boolean }

/** Fração do ácido salicílico convertida em AAS (didática). */
export function conversao(c: CondicoesReacao): number {
  let x = !c.catalisador ? S.conversao_sem_catalisador : c.banho_C < 50 ? S.conversao_banho_frio : S.conversao_ideal;
  if (!c.erlenmeyerSeco) x *= S.fator_conversao_molhado;
  return x;
}

/** Composição de um sólido: mols de AAS e de ácido salicílico. */
export interface Solido { nAas: number; nSa: number }
export const massaSolido = (s: Solido) => s.nAas * MM.aas + s.nSa * MM.sa;
/** Fração em mol de ácido salicílico no sólido. */
export const fracaoSa = (s: Solido) => (s.nAas + s.nSa > 0 ? s.nSa / (s.nAas + s.nSa) : 0);

/** Sólido bruto após a água gelada e a filtração (o ácido salicílico que sobrou precipita junto). */
export function solidoBruto(t: Teorico, x: number, lavagemQuente: boolean): Solido {
  const f = S.recuperacao_isolamento * (lavagemQuente ? S.perda_lavagem_quente : 1);
  return { nAas: t.nProduto * x * f, nSa: (t.nSa - t.nProduto * x) * f };
}

/** Recristalização: o ácido salicílico fica quase todo na água-mãe; ferver em água hidrolisa parte do AAS. */
export function recristalizar(s: Solido, fervendoEmAgua: boolean): Solido {
  const r = S.recuperacao_recristalizacao;
  let nAas = s.nAas;
  let nSa = s.nSa * S.sa_restante_apos_recristalizar;
  if (fervendoEmAgua) {
    const h = nAas * S.hidrolise_fervura;
    nAas -= h;
    nSa += h; // hidrolisado no fim, cristaliza junto
  }
  return { nAas: nAas * r, nSa: nSa * r };
}

/** Teste de FeCl3: 0 = amarelo (negativo) a 1 = violeta intenso. */
export function intensidadeFeCl3(xSa: number): number {
  if (xSa < S.limiar_fecl3_fracao_sa) return 0;
  return Math.min(1, 0.25 + 0.75 * Math.min(1, xSa / 0.2));
}
export function corFeCl3(intensidade: number): string {
  // amarelo-palha do FeCl3 em etanol → violeta do complexo com o fenol
  const a = [232, 205, 120];
  const b = [110, 40, 120];
  const k = Math.min(1, Math.max(0, intensidade));
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Ponto de fusão (°C): início e fim da faixa. Ácido salicílico puro → PF dele; mistura → depressão didática linear. */
export function pontoDeFusao(xSa: number): { inicio: number; fim: number } {
  if (xSa > 0.95) return { inicio: PF_SA - 1, fim: PF_SA };
  const pct = xSa * 100;
  const fim = PF_AAS - S.depressao_pf_C_por_pct_sa * pct * 0.6;
  const inicio = fim - S.faixa_pf_base_C - S.faixa_pf_C_por_pct_sa * pct;
  return { inicio: Math.round(inicio * 10) / 10, fim: Math.round(fim * 10) / 10 };
}

// ---------- IV esquemático ----------
export const BANDAS = d.infravermelho.bandas;
const lorentz = (nu: number, c: number, w: number) => 1 / (1 + ((nu - c) / (w / 2)) ** 2);
/** Absorbância esquemática em ν (cm⁻¹) para uma amostra com fração de AAS `fAas` (0–1). */
export function absorbanciaIV(nu: number, fAas: number): number {
  const fSa = 1 - fAas;
  let a = 0;
  for (const b of BANDAS) {
    const peso = (b.em.includes('aas') ? fAas : 0) + (b.em.includes('sa') ? fSa : 0);
    const alt = b.id.startsWith('oh') ? 0.45 : b.id === 'anel' ? 0.35 : 0.9;
    a += peso * alt * lorentz(nu, b.centro_cm, b.largura_cm);
  }
  return a;
}
/** Espectro em transmitância (%T) de 4000 a 650 cm⁻¹, com ruído do aparelho. */
export function espectroIV(fAas: number, ruido: () => number, contato = true, passo = 10): { nu: number; T: number }[] {
  const out: { nu: number; T: number }[] = [];
  for (let nu = 4000; nu >= 650; nu -= passo) {
    const A = contato ? absorbanciaIV(nu, fAas) : 0;
    const r = (contato ? S.ruido_ir : S.ruido_ir_sem_contato) * ruido();
    out.push({ nu, T: Math.max(0, Math.min(100, 100 * 10 ** -A + 100 * r)) });
  }
  return out;
}
