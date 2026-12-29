// corrosao-galvanica.ts — quem é ânodo e quem é cátodo em cada placa, a cor que aparece e o cruzamento das correntes.
import d from '../../data/lab/corrosao-galvanica.json';

export type Placa = 'dobrado' | 'cobre' | 'zinco';
export type Cor = 'azul' | 'rosa' | 'nada';
export type Zona = 'cabeca' | 'haste' | 'dobra' | 'ponta' | 'metal';
type Par = 'Zn' | 'Fe' | 'Sn' | 'Cu' | 'O2';
const EV = d.simulacao.evans;
export const E0 = Object.fromEntries(d.literatura.potenciais_V.map((p) => [p.id, p.E])) as Record<Par, number>;
export const PLACAS: { id: Placa; nome: string; metal: 'Cu' | 'Zn' | null; zonas: Zona[] }[] = [
  { id: 'dobrado', nome: 'Prego dobrado', metal: null, zonas: ['cabeca', 'haste', 'dobra', 'ponta'] },
  { id: 'cobre', nome: 'Prego com cobre', metal: 'Cu', zonas: ['cabeca', 'metal', 'ponta'] },
  { id: 'zinco', nome: 'Prego com zinco', metal: 'Zn', zonas: ['cabeca', 'metal', 'ponta'] },
];
/** menor E° cede elétrons: é o ânodo do par */
export const anodo = (a: Par, b: Par): Par => (E0[a] < E0[b] ? a : b);
/**
 * Cor esperada junto de cada zona. Fe²⁺ (ânodo de ferro) dá azul; OH⁻ (cátodo) dá rosa; Zn²⁺ não tem indicador aqui.
 * Sem contato elétrico (óxido no meio), cada prego se comporta como se estivesse sozinho.
 */
export function cor(placa: Placa, zona: Zona, contato = true): Cor {
  const metal = PLACAS.find((p) => p.id === placa)!.metal;
  const sozinho: Record<Zona, Cor> = { cabeca: 'azul', dobra: 'azul', ponta: 'azul', haste: 'rosa', metal: 'nada' };
  if (!metal || !contato) return sozinho[zona];
  const ferroCede = anodo('Fe', metal) === 'Fe';
  if (zona === 'metal') return ferroCede ? 'rosa' : 'nada';
  return ferroCede ? 'azul' : 'rosa';
}
/** cruzamento das retas de oxidação (metal que cede) e de redução do O₂: potencial e corrente (unidade arbitrária) */
export function cruzamento(placa: Placa): { E: number; I: number; cede: 'Fe' | 'Zn' } {
  const metal = PLACAS.find((p) => p.id === placa)!.metal, cede = metal && anodo('Fe', metal) === metal ? 'Zn' : 'Fe';
  const lA = Math.log10(EV.I0_metal), lC = Math.log10(EV.I0_O2[metal ?? 'Fe']);
  const L = (E0.O2 + EV.b_c * lC - E0[cede] + EV.b_a * lA) / (EV.b_a + EV.b_c);
  return { E: E0[cede] + EV.b_a * (L - lA), I: 10 ** L, cede };
}
/** o ferro só sai se o potencial do conjunto fica acima do E° dele */
export const ferroProtegido = (placa: Placa) => cruzamento(placa).E < E0.Fe;
/** quanto do halo já se vê (0–1) */
export const halo = (min: number, sal: boolean) => (1 - Math.exp(-min / d.simulacao.tau_halo_min)) * (sal ? 1 : d.simulacao.sem_sal);
