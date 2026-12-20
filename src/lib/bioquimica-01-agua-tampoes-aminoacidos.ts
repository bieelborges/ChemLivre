// Modelo puro do módulo 1 de Bioquímica: Henderson–Hasselbalch, tampão bicarbonato aberto, carga e pI de aminoácidos e peptídeos.
import dados from '../data/bioquimica-01-agua-tampoes-aminoacidos.json';

export type TipoGrupo = 'acido' | 'base';
export interface Grupo { rotulo: string; pKa: number; tipo: TipoGrupo }
export interface Aminoacido {
  nome: string; tres: string; um: string; Mr: number; pK1: number; pK2: number;
  pKR: number | null; tipoR: TipoGrupo | null; pI: number; classe: string;
}

export const AMINOACIDOS = dados.aminoacidos as Aminoacido[];
export const BICARBONATO = dados.tampoes.bicarbonato;

export const aminoacidoPorTres = (tres: string): Aminoacido => {
  const a = AMINOACIDOS.find((x) => x.tres === tres);
  if (!a) throw new Error(`aminoácido desconhecido: ${tres}`);
  return a;
};

/** pH = pKa + log10([A⁻]/[HA]). */
export const hendersonHasselbalch = (pKa: number, razaoBaseAcido: number): number => pKa + Math.log10(razaoBaseAcido);

/** Fração do grupo na forma protonada (HA ou BH⁺) em dado pH. */
export const fracaoProtonada = (pH: number, pKa: number): number => 1 / (1 + 10 ** (pH - pKa));

export type EstadoAcidoBase = 'acidose' | 'normal' | 'alcalose';

/** Sangue como tampão aberto: [CO₂(d)] = kHenry·pCO₂ e pH = pK_comb + log([HCO₃⁻]/[CO₂(d)]). */
export function bicarbonatoAberto(pCO2_kPa: number, hco3_mM: number, pKcomb = BICARBONATO.pK_combinado, kHenry = BICARBONATO.kHenry_mM_por_kPa) {
  const co2 = kHenry * pCO2_kPa;
  const razao = hco3_mM / co2;
  const pH = hendersonHasselbalch(pKcomb, razao);
  const [min, max] = BICARBONATO.faixa_plasma_pH;
  const estado: EstadoAcidoBase = pH < min - 0.005 ? 'acidose' : pH > max + 0.005 ? 'alcalose' : 'normal';
  return { co2Dissolvido_mM: co2, razao, pH, estado };
}

/** Grupos ionizáveis de um aminoácido livre. */
export function gruposDoAminoacido(a: Aminoacido): Grupo[] {
  const g: Grupo[] = [
    { rotulo: 'α-COOH', pKa: a.pK1, tipo: 'acido' },
    { rotulo: 'α-NH₃⁺', pKa: a.pK2, tipo: 'base' },
  ];
  if (a.pKR !== null && a.tipoR) g.push({ rotulo: `R (${a.tres})`, pKa: a.pKR, tipo: a.tipoR });
  return g;
}

/** Peptídeo (ex.: ['Asp','His','Lys']): pK do N-terminal e do C-terminal tirados do aminoácido livre (aproximação) mais as cadeias laterais. */
export function gruposDoPeptideo(sequencia: string[]): Grupo[] {
  const aas = sequencia.map(aminoacidoPorTres);
  const g: Grupo[] = [
    { rotulo: 'N-terminal', pKa: aas[0].pK2, tipo: 'base' },
    { rotulo: 'C-terminal', pKa: aas[aas.length - 1].pK1, tipo: 'acido' },
  ];
  aas.forEach((a, i) => { if (a.pKR !== null && a.tipoR) g.push({ rotulo: `${a.tres}${i + 1}`, pKa: a.pKR, tipo: a.tipoR }); });
  return g;
}

/** Carga líquida média: Σ bases protonadas (+1 cada) − Σ ácidos desprotonados (−1 cada). */
export function cargaLiquida(pH: number, grupos: Grupo[]): number {
  return grupos.reduce((z, g) => z + (g.tipo === 'base' ? fracaoProtonada(pH, g.pKa) : -(1 - fracaoProtonada(pH, g.pKa))), 0);
}

/** pI: pH em que a carga líquida média é zero (bisseção; Z cai de forma monótona com o pH). */
export function pontoIsoeletrico(grupos: Grupo[]): number {
  let lo = -2, hi = 16;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (cargaLiquida(mid, grupos) > 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Atalho do livro: média dos dois pKa que flanqueiam a espécie neutra (só vale com no máximo um grupo R). */
export function pIPorMediaDosFlanqueantes(a: Aminoacido): number {
  const pks = [a.pK1, a.pK2, ...(a.pKR !== null ? [a.pKR] : [])].sort((x, y) => x - y);
  const i = a.tipoR === 'base' ? 1 : 0; // R básico: o neutro fica entre o 2º e o 3º pK; sem R ou com R ácido, entre o 1º e o 2º
  const [x, y] = [pks[i], pks[i + 1]];
  return (x + y) / 2;
}

export type Migracao = 'catodo' | 'anodo' | 'parado';
/** Cátions vão ao cátodo (−), ânions ao ânodo (+); |Z| < 0,1 conta como parado. */
export const migracao = (Z: number): Migracao => (Z > 0.1 ? 'catodo' : Z < -0.1 ? 'anodo' : 'parado');

/** Curva de titulação: carga contra pH (de min a max), para desenhar o gráfico. */
export function curvaCarga(grupos: Grupo[], pHmin = 0, pHmax = 14, passo = 0.1) {
  const pts: { pH: number; Z: number }[] = [];
  for (let pH = pHmin; pH <= pHmax + 1e-9; pH += passo) pts.push({ pH: Math.round(pH * 100) / 100, Z: cargaLiquida(pH, grupos) });
  return pts;
}
