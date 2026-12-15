// ============================================================
// analitica-volumetria-acido-base.ts — modelo puro do módulo 7 da Analítica (volumetria ácido-base e polipróticos).
// Sem tela: os componentes de src/components/analitica-volumetria-acido-base/ só LEEM daqui.
// Fontes: Skoog et al., Fundamentos de Química Analítica, 8ª ed., Caps. 9, 14, 15 e 16 (cópia em espanhol; páginas dos cabeçalhos) e Apêndice 3.
// Números: src/data/analitica-volumetria-acido-base.json. Tudo a 25 °C, atividade desprezada, como no livro.
// Química: a curva NÃO é feita por regiões aproximadas. Vale o BALANÇO DE CARGA exato (Recuadro 14.1, p. 380, estendido por nós a n prótons):
//   [H⁺] − [OH⁻] + [Na⁺] − [Cl⁻] + c·Σ αⱼ·(z − j) = 0, com tudo diluído pelo volume total. Isolando o volume do titulante sai V(pH) em
//   forma fechada (sem raiz numérica), contínua mesmo no ponto de equivalência e em soluções muito diluídas.
//   αⱼ = fração com j prótons perdidos, de fracoes() de equilibrio-complexos.ts (L = [H⁺], β de protonação). z = carga da forma totalmente protonada.
// ============================================================
import dados from '../data/analitica-volumetria-acido-base.json';
import { fracoes } from './equilibrio-complexos';

export { fmt, cientifico } from './analitica-atividade';

export const KW = dados.constantes.kw;
const LN10 = Math.LN10;

// ---------- dados ----------
export interface Familia { id: string; rotulo: string; formula: string; n: number; z: number; kas: number[]; protons_fortes?: number }
export const FAMILIAS = dados.familias as Familia[];
export function familia(id: string): Familia {
  const f = FAMILIAS.find((x) => x.id === id);
  if (!f) throw new Error(`família ácido-base desconhecida: ${id}`);
  return f;
}
export interface Indicador {
  id: string; nome: string; faixa: [number, number]; pk_in: number; pk_in_origem: string; faixa_crc: [number, number];
  mudanca: string; mudanca_crc: string; cor_acida: { hex: string | null; rotulo: string }; cor_basica: { hex: string | null; rotulo: string };
}
export const INDICADORES = dados.indicadores as Indicador[];
export function indicador(id: string): Indicador {
  const i = INDICADORES.find((x) => x.id === id);
  if (!i) throw new Error(`indicador desconhecido: ${id}`);
  return i;
}
export const CONFERENCIAS = dados.conferencias;
export const PADROES = dados.padroes;

export const pKa = (ka: number) => -Math.log10(ka);

// ---------- frações α (convenção do livro: α₀ = H_nA, αₙ = base totalmente desprotonada) ----------
/** β de protonação a partir dos Ka: βᵢ = 1 / (Ka_n · … · Ka_(n−i+1)). */
export function betasDeProtonacao(kas: number[]): number[] {
  const n = kas.length;
  const b: number[] = [];
  let acc = 1;
  for (let i = 1; i <= n; i++) { acc /= kas[n - i]; b.push(acc); }
  return b;
}
/** α₀…αₙ (j = prótons perdidos) em um pH. A soma é 1. */
export function alfasEmPh(kas: number[], pH: number): number[] {
  const n = kas.length;
  const f = fracoes(betasDeProtonacao(kas), 10 ** -pH); // índice = prótons LIGADOS
  return Array.from({ length: n + 1 }, (_, j) => f[n - j]);
}
/** Carga média por unidade de analito: Σ αⱼ (z − j). */
export const cargaMedia = (fam: Familia, pH: number): number => alfasEmPh(fam.kas, pH).reduce((s, a, j) => s + a * (fam.z - j), 0);
/** Variância do nº de prótons perdidos, Σ j²αⱼ − (Σ jαⱼ)²: é o que dá o β do tampão. */
export function variancia(alfas: number[]): number {
  const m = alfas.reduce((s, a, j) => s + j * a, 0);
  return alfas.reduce((s, a, j) => s + j * j * a, 0) - m * m;
}

// ---------- sistemas titulados ----------
export interface Sistema {
  id: string; rotulo: string;
  familia: Familia | null; // null: só ácido forte (HCl) ou base forte
  titulante: 'base' | 'acido';
  /** HCl (Cl⁻) por mol do analito principal; para só HCl, 1 */
  forte: number;
  /** Na⁺ espectador por mol do analito principal (Na₂CO₃: 2) */
  naPorAnalito: number;
  /** mol da família por mol do analito principal (padrão 1) */
  familiaPorAnalito: number;
}
const base = { forte: 0, naPorAnalito: 0, familiaPorAnalito: 1 };
export function sistemaDeFamilia(id: string, extra: Partial<Sistema> = {}): Sistema {
  const f = familia(id);
  return { id, rotulo: f.rotulo, familia: f, titulante: 'base', ...base, ...extra };
}
export const sistemaHCl = (): Sistema => ({ id: 'hcl', rotulo: 'HCl', familia: null, titulante: 'base', ...base, forte: 1 });
/** Ácido fraco hipotético HA com pKa dado (exemplo nosso). */
export function sistemaFraco(pka: number, comHCl = false): Sistema {
  const fam: Familia = { id: 'fraco', rotulo: `HA (pKa ${pka})`, formula: 'HA', n: 1, z: 0, kas: [10 ** -pka] };
  return { id: comHCl ? 'hcl-ha' : 'fraco', rotulo: comHCl ? `HCl + HA (pKa ${pka})` : fam.rotulo, familia: fam, titulante: 'base', ...base, forte: comHCl ? 1 : 0 };
}
export const sistemaNa2CO3 = (): Sistema => sistemaDeFamilia('carbonico', { titulante: 'acido', naPorAnalito: 2, rotulo: 'Na₂CO₃' });
export const sistemaNH3 = (): Sistema => sistemaDeFamilia('amonio', { titulante: 'acido', rotulo: 'NH₃' });
/** NaOH com fração f dos OH⁻ já convertida em CO₃²⁻ (CO₂ + 2 OH⁻ → CO₃²⁻ + H₂O), titulado com HCl. O analito principal é o NaOH nominal. */
export function sistemaNaohCarbonatado(f: number): Sistema {
  return { id: 'naoh-carbonatado', rotulo: 'NaOH carbonatado', familia: familia('carbonico'), titulante: 'acido', forte: 0, naPorAnalito: 1, familiaPorAnalito: f / 2 };
}

/** Concentrações iniciais (mol/L) dos componentes, a partir do analito principal. */
function iniciais(s: Sistema, cAn: number) {
  return { cFam: s.familia ? cAn * s.familiaPorAnalito : 0, cCl: cAn * s.forte, cNa: cAn * s.naPorAnalito };
}

/** Volume (mL) de titulante para um dado pH — a "equação mestra inversa", exata e contínua. Pode dar negativo abaixo do pH inicial. */
export function volumeEmPh(s: Sistema, cAn: number, v0: number, ct: number, pH: number): number {
  const { cFam, cCl, cNa } = iniciais(s, cAn);
  const h = 10 ** -pH;
  const d = h - KW / h;
  const z = s.familia && cFam > 0 ? cargaMedia(s.familia, pH) : 0;
  const soma = d + (cNa - cCl) + cFam * z;
  return s.titulante === 'base' ? (-v0 * soma) / (ct + d) : (v0 * soma) / (ct - d);
}
/** pH em um volume (mL): inversão por bisseção de V(pH), que é monotônica. */
export function phEmVolume(s: Sistema, cAn: number, v0: number, ct: number, v: number): number {
  let lo = -1;
  let hi = 15;
  const sobe = s.titulante === 'base'; // base: V cresce com o pH
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const vm = volumeEmPh(s, cAn, v0, ct, mid);
    if ((vm < v) === sobe) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
export const phInicial = (s: Sistema, cAn: number, v0: number, ct: number) => phEmVolume(s, cAn, v0, ct, 0);

/** β do tampão (mol/L por unidade de pH): ln10 · ([H⁺] + [OH⁻] + c·Var(j)), com c já diluída (Cap. 9, Seção 9C.2, p. 260). */
export function capacidadeTamponante(s: Sistema, cAn: number, v0: number, v: number, pH: number): number {
  const h = 10 ** -pH;
  const { cFam } = iniciais(s, cAn);
  const c = (cFam * v0) / (v0 + v);
  const varj = s.familia && c > 0 ? variancia(alfasEmPh(s.familia.kas, pH)) : 0;
  return LN10 * (h + KW / h + c * varj);
}

// ---------- equivalências ----------
export type Nitidez = 'nitido' | 'marginal' | 'ausente';
export interface Equivalencia { v: number; k: number; nitidez: Nitidez; rotulo: string }
/** Regra prática do livro (p. 420): dois pontos finais úteis se Ka_k/Ka_(k+1) > 10⁴ e o Ka mais fraco > 10⁻⁸. O limite de 10³ para "marginal" é nosso. */
export function nitidezDoPasso(kas: number[], k: number): Nitidez {
  const ka = kas[k - 1];
  if (ka < 1e-8) return 'ausente';
  if (k === kas.length) return 'nitido';
  const razao = ka / kas[k];
  return razao >= 1e4 ? 'nitido' : razao >= 1e3 ? 'marginal' : 'ausente';
}
/** Igual, para uma BASE titulada com ácido: o k-ésimo passo protona a espécie de constante Ka_(n−k+1), que precisa ter Kb ≥ 10⁻⁸ (Ka ≤ 10⁻⁶). */
export function nitidezDoPassoBase(kas: number[], k: number): Nitidez {
  const n = kas.length;
  const m = n - k + 1;
  if (kas[m - 1] > 1e-6) return 'ausente';
  if (k === n) return 'nitido';
  const razao = kas[m - 2] / kas[m - 1];
  return razao >= 1e4 ? 'nitido' : razao >= 1e3 ? 'marginal' : 'ausente';
}
export function equivalencias(s: Sistema, cAn: number, v0: number, ct: number): Equivalencia[] {
  const { cFam, cCl, cNa } = iniciais(s, cAn);
  const out: Equivalencia[] = [];
  const fam = s.familia;
  if (s.titulante === 'base') {
    if (cCl > 0) out.push({ v: (v0 * cCl) / ct, k: 0, nitidez: 'nitido', rotulo: '' });
    // Na⁺ espectador (ex.: NaH₂PO₄ junto do ácido) já neutralizou parte dos prótons: entra subtraindo
    const menosNa = cNa;
    if (fam && cFam > 0) {
      const pf = fam.protons_fortes ?? 0;
      if (pf > 0) out.push({ v: (v0 * (cCl + cFam * pf - menosNa)) / ct, k: 0, nitidez: 'ausente', rotulo: '' });
      for (let k = 1; k <= fam.n; k++) out.push({ v: (v0 * (cCl + cFam * (pf + k) - menosNa)) / ct, k, nitidez: nitidezDoPasso(fam.kas, k), rotulo: '' });
    }
  } else {
    // ácido titulando base: referência = forma totalmente desprotonada + OH⁻ livre
    const oh = cNa - cCl - (fam ? cFam * (fam.n - fam.z) : 0);
    if (!fam || cFam === 0) out.push({ v: (v0 * cNa) / ct, k: 0, nitidez: 'nitido', rotulo: '' });
    else for (let k = 1; k <= fam.n; k++) out.push({ v: (v0 * (oh + k * cFam)) / ct, k, nitidez: nitidezDoPassoBase(fam.kas, k), rotulo: '' });
  }
  return out.map((e, i) => ({ ...e, rotulo: out.length > 1 ? `PE${i + 1}` : 'PE' }));
}

// ---------- a curva ----------
export interface PontoTitulacao { pH: number; v: number; derivada1: number; derivada2: number; capacidadeTamponante: number }
export interface CurvaTitulacao {
  sistema: Sistema; cAnalito: number; vAnalito: number; cTitulante: number;
  pontos: PontoTitulacao[]; equivalencias: Equivalencia[]; vMax: number; phInicial: number;
  volumeEmPh: (pH: number) => number; phEmVolume: (v: number) => number;
}
/**
 * Curva exata pH × V com 1ª e 2ª derivadas (em 1/mL e 1/mL²) e β. Percorre o pH (passo 0,02) do valor inicial até o extremo,
 * porque V(pH) é fechada; as derivadas saem de V′ e V″ por diferenças centrais curtas em pH: pH′ = 1/V′ e pH″ = −V″/V′³.
 */
export function curvaTitulacaoExata(s: Sistema, cAn: number, v0: number, ct: number, vMax?: number): CurvaTitulacao {
  const eqs = equivalencias(s, cAn, v0, ct);
  const vFim = eqs.length ? eqs[eqs.length - 1].v : v0;
  const limite = vMax ?? 1.6 * vFim;
  const f = (pH: number) => volumeEmPh(s, cAn, v0, ct, pH);
  const ph0 = phEmVolume(s, cAn, v0, ct, 0);
  const sobe = s.titulante === 'base';
  const passo = 0.02 * (sobe ? 1 : -1);
  const pontos: PontoTitulacao[] = [];
  const e = 1e-4;
  for (let ph = ph0; sobe ? ph <= 14 : ph >= 0; ph += passo) {
    const v = Math.max(0, f(ph));
    if (v > limite) break;
    const a = f(ph - e);
    const b = f(ph + e);
    const v1 = (b - a) / (2 * e); // dV/dpH
    const v2 = (b - 2 * v + a) / (e * e);
    pontos.push({ pH: ph, v, derivada1: 1 / v1, derivada2: -v2 / v1 ** 3, capacidadeTamponante: capacidadeTamponante(s, cAn, v0, v, ph) });
  }
  return { sistema: s, cAnalito: cAn, vAnalito: v0, cTitulante: ct, pontos, equivalencias: eqs, vMax: limite, phInicial: ph0, volumeEmPh: f, phEmVolume: (v) => phEmVolume(s, cAn, v0, ct, v) };
}

/** Volumes que o aluno percorre: malha grossa, mais pontos finos em volta de cada PE. Começa em 0. */
export function volumesDeLeitura(veqs: number[], vMax: number, n = 25): number[] {
  const set = new Set<number>([0]);
  const passo = veqs[veqs.length - 1] / n;
  for (let v = passo; v <= vMax + 1e-9; v += passo) set.add(Number(v.toFixed(6)));
  for (const ve of veqs) for (const f of [-0.02, -0.01, -0.004, -0.002, 0, 0.002, 0.004, 0.01, 0.02]) set.add(Number((ve * (1 + f)).toFixed(6)));
  return [...set].filter((v) => v <= vMax + 1e-9).sort((a, b) => a - b);
}
/** Leitura em um volume: pH, 1ª e 2ª derivadas (diferenças centrais em V) e β. */
export function leituraEmVolume(curva: CurvaTitulacao, v: number) {
  const h = Math.max(1e-4, v * 1e-4);
  const a = curva.phEmVolume(Math.max(0, v - h));
  const b = curva.phEmVolume(v);
  const c = curva.phEmVolume(v + h);
  const hh = v - h < 0 ? h / 2 : h; // no zero a diferença é só para a frente
  return {
    pH: b,
    derivada1: (c - a) / (v - h < 0 ? v + h : 2 * h),
    derivada2: v - h < 0 ? NaN : (c - 2 * b + a) / (hh * hh),
    capacidadeTamponante: capacidadeTamponante(curva.sistema, curva.cAnalito, curva.vAnalito, v, b),
  };
}

/** Volume em que a 2ª derivada cruza zero (inflexão), com interpolação linear, dentro de [de, ate]. */
export function inflexaoPorSegundaDerivada(curva: CurvaTitulacao, de: number, ate: number): number | null {
  const p = curva.pontos.filter((x) => x.v >= de && x.v <= ate);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i].derivada2;
    const b = p[i + 1].derivada2;
    if (a > 0 && b <= 0) return p[i].v + (a / (a - b)) * (p[i + 1].v - p[i].v);
  }
  return null;
}

// ---------- indicadores ----------
/** Erro volumétrico relativo (%) ao parar em um pH: (V(pH) − Veq) / Veq × 100. */
export function erroEmPh(curva: CurvaTitulacao, pH: number, veq: number): number {
  return ((curva.volumeEmPh(pH) - veq) / veq) * 100;
}
/** Erro ao parar no começo, no meio e no fim da faixa de viragem do indicador (em relação ao PE de índice `iPe`, padrão o último). */
export function erroIndicador(curva: CurvaTitulacao, faixa: [number, number], iPe = curva.equivalencias.length - 1): { inicio: number; meio: number; fim: number } {
  const veq = curva.equivalencias[iPe].v;
  const meio = (faixa[0] + faixa[1]) / 2;
  return { inicio: erroEmPh(curva, faixa[0], veq), meio: erroEmPh(curva, meio, veq), fim: erroEmPh(curva, faixa[1], veq) };
}
/** Faixa de pH do "salto": de V = Veq(1 − tol) a Veq(1 + tol). tol = 0,5 % do volume é critério NOSSO (comparável à leitura de uma bureta). */
export function faixaDoSalto(curva: CurvaTitulacao, iPe = curva.equivalencias.length - 1, tol = 0.005): [number, number] {
  const veq = curva.equivalencias[iPe].v;
  const a = curva.phEmVolume(veq * (1 - tol));
  const b = curva.phEmVolume(veq * (1 + tol));
  return [Math.min(a, b), Math.max(a, b)];
}
/** O indicador serve se, em toda a sua faixa de viragem, o erro de volume fica dentro de ± tol (critério nosso). */
export function indicadorServe(curva: CurvaTitulacao, ind: Indicador, iPe = curva.equivalencias.length - 1, tol = 0.005): boolean {
  const e = erroIndicador(curva, ind.faixa, iPe);
  return Math.max(Math.abs(e.inicio), Math.abs(e.fim)) <= tol * 100;
}
/** Fração da forma básica In⁻ pela Eq. 14.2 (p. 374): [In⁻]/([HIn]+[In⁻]) = 1 / (1 + 10^(pKIn − pH)). */
export const fracaoBasica = (ind: Indicador, pH: number): number => 1 / (1 + 10 ** (ind.pk_in - pH));
const aHex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const paraHex = (c: number[]) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
/** Cor ilustrativa (mistura linear das duas cores nomeadas, nossa) e opacidade; "incolor" é a ausência de cor (opacidade = fração básica). */
export function corDoIndicador(ind: Indicador, pH: number): { hex: string; opacidade: number; rotulo: string } {
  const fb = fracaoBasica(ind, pH);
  const A = ind.cor_acida.hex;
  const B = ind.cor_basica.hex as string;
  const rotulo = fb < 0.1 ? ind.cor_acida.rotulo : fb > 0.9 ? ind.cor_basica.rotulo : 'intermediária';
  if (!A) return { hex: B, opacidade: fb, rotulo };
  const a = aHex(A);
  const b = aHex(B);
  return { hex: paraHex(a.map((x, i) => x + (b[i] - x) * fb)), opacidade: 1, rotulo };
}

// ---------- diagramas ----------
export interface SerieLog { id: string; rotulo: string; log: number[] }
export interface DiagramaLog { ph: number[]; series: SerieLog[]; logCt: number }
/** Diagrama log C × pH (Recuadro 15.4, p. 428–430): uma curva por espécie do ácido, mais H₃O⁺ e OH⁻. Concentração em log₁₀. */
export function diagramaLogConcentracao(kas: number[], cTotal: number, rotulos: string[], passo = 0.1): DiagramaLog {
  const ph: number[] = [];
  for (let p = 0; p <= 14 + 1e-9; p += passo) ph.push(Number(p.toFixed(6)));
  const logCt = Math.log10(cTotal);
  const series: SerieLog[] = rotulos.map((r, j) => ({ id: `j${j}`, rotulo: r, log: ph.map((p) => logCt + Math.log10(Math.max(alfasEmPh(kas, p)[j], 1e-300))) }));
  series.push({ id: 'h', rotulo: 'H₃O⁺', log: ph.map((p) => -p) });
  series.push({ id: 'oh', rotulo: 'OH⁻', log: ph.map((p) => p - 14) });
  return { ph, series, logCt };
}
/** pH exato de uma solução do ácido (cNa = 0), do sal NaHA (cNa = cT) ou de Na₂A (cNa = 2cT): balanço de carga, bisseção. */
export function phDeSolucao(kas: number[], cT: number, cNa: number): number {
  const fam: Familia = { id: 'x', rotulo: '', formula: '', n: kas.length, z: 0, kas };
  const g = (pH: number) => { const h = 10 ** -pH; return h - KW / h + cNa + cT * cargaMedia(fam, pH); };
  let lo = -1;
  let hi = 15;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (g(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
export interface CondicaoProtonica { k: number; rotulo: string; esquerda: string; direita: string; cNaPorCt: number }
/** As n + 1 soluções "ácido, NaHA, …, Na_nA" e os dois lados do cruzamento que lê o pH (índice j; −1 = H₃O⁺, n+1 = OH⁻). */
export function condicoesProtonicas(n: number): { k: number; cNaPorCt: number; j1: number; j2: number }[] {
  return Array.from({ length: n + 1 }, (_, k) => ({ k, cNaPorCt: k, j1: k === 0 ? -1 : k - 1, j2: k === n ? n + 1 : k + 1 }));
}
const logEspecie = (kas: number[], pH: number, j: number): number => {
  if (j === -1) return -pH;
  if (j === kas.length + 1) return pH - 14;
  return Math.log10(Math.max(alfasEmPh(kas, pH)[j], 1e-300));
};
/** pH em que duas curvas do diagrama (índices j1 e j2; −1 = H₃O⁺, n + 1 = OH⁻) se cruzam, para a concentração total cT; null se não houver cruzamento entre 0 e 14. */
export function cruzamento(kas: number[], cT: number, j1: number, j2: number): number | null {
  const d = (p: number) => logConcentracao(kas, cT, p, j1) - logConcentracao(kas, cT, p, j2);
  let lo = 0;
  let hi = 14;
  if (d(lo) * d(hi) > 0) return null;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (d(lo) * d(mid) <= 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
/** log C de uma espécie (j) em um pH, para a leitura no diagrama. */
export function logConcentracao(kas: number[], cT: number, pH: number, j: number): number {
  return j === -1 || j === kas.length + 1 ? logEspecie(kas, pH, j) : Math.log10(cT) + logEspecie(kas, pH, j);
}

// ---------- padrões, carbonato e Kjeldahl ----------
/** Ex. 16.2 (p. 440): concentração efetiva do NaOH que absorveu CO₂ e erro relativo (%) conforme o indicador. */
export function erroDeCarbonato(cNaOH: number, mCO2g: number, vL: number, indicadorFaixa: 'basico' | 'acido') {
  const cCarb = mCO2g / PADROES.massa_molar_co2 / vL; // mol/L de CO₃²⁻ formado (1 CO₂ → 1 CO₃²⁻, gasta 2 OH⁻)
  const cEf = indicadorFaixa === 'basico' ? cNaOH - cCarb : cNaOH; // fenolftaleína: CO₃²⁻ + H⁺ → HCO₃⁻ (1 H⁺); ácido: 2 H⁺
  return { cCarbonato: cCarb, cEfetiva: cEf, erroPercentual: ((cEf - cNaOH) / cNaOH) * 100, fracaoOHConvertida: (2 * cCarb) / cNaOH };
}
/** Massa (g) de padrão primário para titular v mL de ácido/base de concentração c (mol/L). */
export function massaDePadrao(massaPorProton: number, vMl: number, c: number): number { return (vMl * c * massaPorProton) / 1000; }
/** Desvio-padrão relativo (%) de uma pesagem com s = 0,1 mg (Ex. 16.1, p. 438–439). */
export const rsdDaPesagem = (massaG: number, sG = 0.0001): number => (sG / massaG) * 100;
/** Ex. 16.3 (p. 444): HCl em excesso retrotitulado com NaOH; % N e % proteína. */
export function kjeldahl(o: { massaG: number; vHclMl: number; cHcl: number; vNaohMl: number; cNaoh: number; fator: number }) {
  const mmolN = o.vHclMl * o.cHcl - o.vNaohMl * o.cNaoh;
  const pctN = ((mmolN * PADROES.massa_molar_n) / (o.massaG * 1000)) * 100;
  return { mmolN, pctN, pctProteina: pctN * o.fator };
}
