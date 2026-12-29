// ============================================================
// aldolica-cruzada.ts — estequiometria e pureza da dibenzalacetona (DBA) e da benzalacetona (BA).
// Cada acetona tem dois lados. A repartição entre livre, BA e DBA é ESTATÍSTICA (didática): p = fração dos lados ocupados.
// ============================================================
import d from '../../data/lab/aldolica-cruzada.json';
const L = d.literatura, S = d.simulacao;

export const M_DBA = L.dba.M, M_BA = L.ba.M, J_HZ = L.rmn.J_Hz, MHZ = L.rmn.MHz;
export const PF_DBA = L.dba.pf_C as [number, number];
export const molBenz = (mL: number) => (mL * L.benzaldeido.d) / L.benzaldeido.M;
export const molAcet = (mL: number) => (mL * L.acetona.d) / L.acetona.M;
export const razao = (benz: number, acet: number) => (acet > 0 ? molBenz(benz) / molAcet(acet) : 0);

/** DBA possível, em gramas, pelo reagente limitante */
export const teorico_g = (benz: number, acet: number) => Math.min(molBenz(benz) / 2, molAcet(acet)) * M_DBA;

/** fração da conversão possível depois de `min` minutos de agitação */
export const conversao = (min: number) => S.conv_max * (1 - Math.exp(-Math.max(0, min) / S.tau_min));

export interface Solido { dba: number; ba: number; benz: number; soda: number }
/** o que fica no papel, em gramas; a benzalacetona sai quase toda com o etanol */
export function solido(benz: number, acet: number, conv: number, lavagens: number): Solido {
  const nA = molAcet(acet), nB = molBenz(benz);
  if (!nA || !nB) return { dba: 0, ba: 0, benz: 0, soda: 0 };
  const p = Math.min(1, nB / (2 * nA)) * conv, k = 1 - S.perda_filtro;
  const dba = nA * p * p * M_DBA * k, ba = nA * 2 * p * (1 - p) * M_BA * S.presa * k;
  const sobra = Math.max(0, nB - 2 * nA * 1.05) * L.benzaldeido.M * 0.6;
  const seco = dba + ba;
  return { dba, ba, benz: sobra, soda: seco * (S.soda_pct / 100) * Math.max(0, 1 - lavagens / 3) };
}
export const massa = (s: Solido) => s.dba + s.ba + s.benz + s.soda;
export const impureza_pct = (s: Solido) => { const m = massa(s); return m ? S.imp_base_pct + (100 * (m - s.dba)) / m : 100; };

/** faixa de fusão: a impureza puxa para baixo e alarga (queda linear, ajustada a 104–107 °C na receita) */
export function faixaFusao(imp_pct: number): [number, number] {
  const fim = Math.max(48, PF_DBA[1] - S.queda_C_por_pct * imp_pct);
  return [Math.max(40, fim - (PF_DBA[1] - PF_DBA[0]) - S.largura_C_por_pct * Math.min(imp_pct, 20)), fim];
}
/** recristalização em acetato de etila: recupera 80% da DBA e tira quase toda a impureza */
export function recristalizar(s: Solido): { g: number; imp_pct: number } {
  const i = impureza_pct(s), resta = i < 12 ? 0.02 : 0.2;
  const g = s.dba * (L.dba.recuperacao_pct / 100);
  return { g: g * (1 + (i * resta) / 100), imp_pct: i * resta };
}

export interface Linha { ppm: number; h: number; id: string }
/** linhas do espectro: dubletos com o J da fonte; multipletos desenhados com cinco linhas (forma ilustrativa) */
export function espectro(fracBA: number): Linha[] {
  const passo = J_HZ / MHZ / 2, out: Linha[] = [];
  const por = (lista: { id: string; ppm: number; H: number; sinal: string }[], peso: number, origem: string) => {
    if (peso < 0.01) return;
    for (const s of lista) {
      const id = `${origem}-${s.id}`;
      if (s.sinal === 'd') for (const k of [-1, 1]) out.push({ ppm: s.ppm + k * passo, h: (s.H / 2) * peso, id });
      else if (s.sinal === 's') out.push({ ppm: s.ppm, h: s.H * peso, id });
      else [0.12, 0.25, 0.3, 0.2, 0.13].forEach((f, i) => out.push({ ppm: s.ppm + (i - 2) * 0.014, h: s.H * f * peso, id }));
    }
  };
  por(L.rmn.dba, 1 - fracBA, 'dba');
  por(L.rmn.ba, fracBA, 'ba');
  return out;
}
/** altura do espectro em `ppm`, com linhas de largura `w` */
export const sinal = (linhas: Linha[], ppm: number, w = 0.005) => linhas.reduce((s, l) => s + l.h / (1 + ((ppm - l.ppm) / w) ** 2), 0);
