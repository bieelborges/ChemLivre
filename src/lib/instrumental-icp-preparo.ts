// ============================================================
// instrumental-icp-preparo.ts — modelo puro do M18 da Instrumental (emissão atômica, ICP-OES, ICP-MS e abertura de amostras).
// Sem tela: src/components/instrumental-icp-preparo/ só LEEM daqui. Números: src/data/instrumental-icp-preparo.json.
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 8 (Boltzmann, Eq. 8-1 e Ex. 8-2, p. 188), Cap. 10 (ICP p. 215–219; fotometria de chama p. 232–233),
// Cap. 11 (interface Fig. 11-10 p. 243; interferências p. 245–246, Tab. 11-2); Skoog-Fund8 Cap. 28 (p. 859–860, 868, 877, 881–884) e Cap. 36 (p. 1056–1065).
// Boltzmann: NÃO recriada; vem de instrumental-absorcao-atomica (M17), com λ em nm: razaoBoltzmannExcitados(lambdaNm, tK, g1/g0).
// ============================================================
import dados from '../data/instrumental-icp-preparo.json';
import { razaoBoltzmannExcitados } from './instrumental-absorcao-atomica';

export { fmt, cientifico, escala, marcas, aleatorioComSemente, razaoBoltzmannExcitados } from './instrumental-absorcao-atomica';

export const DADOS = dados;
const HC_EV_NM = 1239.84198; // hc em eV·nm (CODATA)

// ---------- Boltzmann (cena 1) ----------
export type ElementoBoltz = (typeof dados.boltzmann_elementos.itens)[number];
export const elementoBoltz = (id: string): ElementoBoltz => {
  const e = dados.boltzmann_elementos.itens.find((x) => x.id === id);
  if (!e) throw new Error(`elemento desconhecido: ${id}`);
  return e;
};
/** E = hc/λ em eV (cálculo nosso; o livro dá a energia do Na em joule, p. 188). */
export const energiaEv = (lambdaNm: number): number => HC_EV_NM / lambdaNm;
/** Nj/N0 do elemento à temperatura T (usa o Boltzmann do M17). */
export const razaoExcitados = (id: string, tK: number): number => {
  const e = elementoBoltz(id);
  return razaoBoltzmannExcitados(e.lambda_nm, tK, e.g_razao);
};
/** Fração no estado fundamental num sistema de dois níveis: N0/(N0+Nj) = 1/(1 + r). */
export const fracaoNoFundamental = (r: number): number => 1 / (1 + r);
/** Aumento relativo de Nj/N0 por +10 K (p. 188: cerca de 4 % para o Na a 2500 K). */
export const variacaoPor10K = (id: string, tK: number): number => razaoExcitados(id, tK + 10) / razaoExcitados(id, tK) - 1;
export type ZonaTermica = 'chama' | 'intermediaria' | 'plasma';
/** Onde cai a temperatura: ≤ 3000 K é o regime de chama (Ex. 8-2 e cauda do plasma, Fund8 p. 860); 6000–8000 K é a zona de observação (Fund8 p. 860). */
export function zonaTermica(tK: number): ZonaTermica {
  if (tK <= 3000) return 'chama';
  if (tK >= dados.boltzmann_elementos.plasma_k_min) return 'plasma';
  return 'intermediaria';
}
/** Quantas vezes mais átomos excitados que a 2500 K (chama do Ex. 8-2). */
export const ganhoSobreChama = (id: string, tK: number): number => razaoExcitados(id, tK) / razaoExcitados(id, dados.boltzmann_elementos.t_exemplo_chama_k);

// ---------- Zonas do plasma (cena 2) ----------
export type ZonaPlasma = (typeof dados.plasma_zonas.itens)[number];
export const zonasDoPlasma = (): readonly ZonaPlasma[] => dados.plasma_zonas.itens;

// ---------- Interface e interferências do ICP-MS (cenas 3 e 4) ----------
export type EtapaInterface = (typeof dados.interface_icpms.etapas)[number];
export type IonPoliatomico = (typeof dados.ions_icpms.ions)[number];
export type AnalitoIcpMs = (typeof dados.ions_icpms.analitos)[number];
/** Massa nominal: soma dos números de massa dos isótopos do íon. */
export const massaNominal = (ion: Pick<IonPoliatomico, 'componentes'>): number => ion.componentes.reduce((s, c) => s + c.a, 0);
export type AcidoDigestao = 'HNO3' | 'HCl' | 'nenhum';
export interface Diagnostico { massa: number; analito: AnalitoIcpMs | null; interferentes: IonPoliatomico[]; pendencia: string | null; poderSeparar: boolean }
/** Íons do plasma/matriz com a mesma razão m/z nominal (só os de Inst5 p. 245–246 e Tab. 11-2); nota externa sobre Cl⁻/⁴⁰Ar³⁵Cl⁺ quando em HCl. */
export function diagnosticarInterferenciaIcpMs(massaAlvo: number, acidoDigestao: AcidoDigestao = 'nenhum'): Diagnostico {
  const interferentes = dados.ions_icpms.ions.filter((i) => massaNominal(i) === massaAlvo);
  const analito = dados.ions_icpms.analitos.find((a) => a.mz === massaAlvo) ?? null;
  const pendencia = acidoDigestao === 'HCl' ? 'Com HCl na digestão forma-se ⁴⁰Ar³⁵Cl⁺ em m/z 75, interferente clássico sobre ⁷⁵As⁺ (Chemistry LibreTexts / Thermo Fisher ICP-MS).' : null;
  // quadrupolo de resolução unitária (1 Da): a mesma massa nominal não se separa (Inst5, p. 245)
  return { massa: massaAlvo, analito, interferentes, pendencia, poderSeparar: interferentes.length === 0 };
}
/** Pressões (torr) das etapas, em escala logarítmica de 0 a 1 (esquerda = vácuo). */
export const posicaoLog = (v: number, min: number, max: number): number => (Math.log10(v) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));

// ---------- Abertura de amostras (cena 5) ----------
export type MetodoAbertura = (typeof dados.digestao.metodos)[number];
export type AcidoAbertura = (typeof dados.digestao.acidos)[number];
export const metodoPorId = (id: string): MetodoAbertura => {
  const m = dados.digestao.metodos.find((x) => x.id === id);
  if (!m) throw new Error(`método desconhecido: ${id}`);
  return m;
};
export const acidoPorId = (id: string): AcidoAbertura => {
  const a = dados.digestao.acidos.find((x) => x.id === id);
  if (!a) throw new Error(`ácido desconhecido: ${id}`);
  return a;
};
/** Em vaso aberto o teto é a ebulição do ácido (Fund8, p. 1056–1057; HNO₃ azeótropo 68 %: PubChem CID 944). */
export const tetoVasoAberto = (acidoId: string): number | null => acidoPorId(acidoId).ebulicao_c;
/** Vaso fechado: a pressão deixa passar da ebulição atmosférica (~175–180 °C a ~120 psig, US EPA 3015A; reator 80 atm até 250 °C, Fund8 p. 1059). */
export const vasoFechadoPassaDaEbulicao = (): boolean => true;

// ---------- Limites de detecção (cena 6; Fund8 Tab. 28.4, p. 877) ----------
export type TecnicaId = 'faas' | 'gfaa' | 'chama' | 'icpoes' | 'icpms';
export type LinhaLD = (typeof dados.limites_tab_28_4.itens)[number];
export const linhaLD = (id: string): LinhaLD => {
  const l = dados.limites_tab_28_4.itens.find((x) => x.id === id);
  if (!l) throw new Error(`elemento desconhecido: ${id}`);
  return l;
};
export const ld = (elId: string, t: TecnicaId): number => linhaLD(elId).ng_ml[t];
/** Técnicas com o menor limite de detecção (pode haver empate, como no Na). */
export function melhoresTecnicas(elId: string): TecnicaId[] {
  const v = linhaLD(elId).ng_ml;
  const min = Math.min(...Object.values(v));
  return (Object.keys(v) as TecnicaId[]).filter((t) => v[t] === min);
}
/** Quantas vezes o limite de a é maior que o de b (a/b). */
export const razaoDeLD = (elId: string, a: TecnicaId, b: TecnicaId): number => ld(elId, a) / ld(elId, b);
