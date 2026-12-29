// Modelo puro do módulo 9 de Orgânica: abertura de epóxidos, acidez no funil, inversões, oxidação, Williamson e éteres coroa.
import dados from '../data/organica-09-alcoois-e-epoxidos.json';
export { dados };
export type Lado = 'esq' | 'dir';
/** Percentagem do produto pelo ataque em cada carbono do epóxido. */
export const abertura = (id: string, meio: 'acido' | 'base') => dados.epoxidos.itens.find((e) => e.id === id)![meio];
export const principal = (id: string, meio: 'acido' | 'base'): Lado => { const a = abertura(id, meio); return a.esq > a.dir ? 'esq' : 'dir'; };
/** Fração na forma aniônica (que vai para a água) num dado pH. */
export const ionizado = (pKa: number, pH: number) => 1 / (1 + 10 ** (pKa - pH));
export type Grupo = 'OH' | 'OTos' | 'Br' | 'OEt';
/** Aplica um reagente ao 2-octanol. lado: +1 é a configuração inicial (R); −1, a invertida. null = não reage. */
export function reagir(e: { g: Grupo; lado: 1 | -1 }, r: 'TosCl' | 'PBr3' | 'EtO'): { g: Grupo; lado: 1 | -1 } | null {
  const inv = (-e.lado) as 1 | -1;
  if (r === 'TosCl') return e.g === 'OH' ? { g: 'OTos', lado: e.lado } : null;
  if (r === 'PBr3') return e.g === 'OH' ? { g: 'Br', lado: inv } : null;
  return e.g === 'OTos' || e.g === 'Br' ? { g: 'OEt', lado: inv } : null;
}
export type Alcool = 'prim' | 'sec' | 'terc';
/** Estado de oxidação do carbono do álcool: 0 álcool, 1 aldeído ou cetona, 2 ácido. */
export function oxidar(tipo: Alcool, nivel: number, r: 'PCC' | 'CrO3') {
  if (tipo === 'terc') return nivel;
  if (tipo === 'sec') return 1;
  return r === 'PCC' ? Math.max(nivel, 1) : 2;
}
/** Williamson: só dá éter se o carbono atacado for pouco impedido. */
export const williamson = (carbono: 'CH3' | 'terc') => (carbono === 'CH3' ? 'éter' : 'alqueno');
/** −1: o íon não cabe; 0: encaixe; 1: sobra espaço. */
export const encaixe = (ion: string, n: number) => Math.sign(n - dados.coroas.itens.find((c) => c.ion === ion)!.n);
