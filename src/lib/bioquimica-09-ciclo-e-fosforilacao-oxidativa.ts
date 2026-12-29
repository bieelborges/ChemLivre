// Modelo puro do módulo 9 de Bioquímica: carbonos do ciclo, prótons da cadeia, motor da ATP sintase e câmara de O₂.
import dados from '../data/bioquimica-09-ciclo-e-fosforilacao-oxidativa.json';
export { dados };
/** Dono de cada carbono: 'v' (já estava no ciclo) ou 'a' (veio do acetil da 1ª volta), 'b' (acetil da 2ª). */
export type C = 'v' | 'a' | 'b';
export interface Roda { cadeia: C[]; ramo: C | null; co2: C[]; nadh: number; fadh2: number; gtp: number; nome: string }
/** Estado depois de k passos (8 por volta), partindo do oxaloacetato todo 'v'. */
export function roda(k: number): Roda {
  let cad: C[] = ['v', 'v', 'v', 'v'], ramo: C | null = null; const r = { co2: [] as C[], nadh: 0, fadh2: 0, gtp: 0 };
  for (let i = 0; i < k; i++) {
    const p = i % 8, novo: C = i < 8 ? 'a' : 'b';
    if (p === 0) { const [c1, c2, c3, c4] = cad; cad = [novo, novo, c2, c3, c4]; ramo = c1; } // citrato: acetil no C2 do oxaloacetato; C1 vira o ramo
    if (p === 2) { r.co2.push(ramo!); ramo = null; r.nadh++; }                                   // sai o carboxilato do ramo
    if (p === 3) { r.co2.push(cad[4]); cad = cad.slice(0, 4); r.nadh++; }                        // sai a outra ponta antiga
    if (p === 4) r.gtp++; if (p === 5) r.fadh2++; if (p === 7) r.nadh++;
  }
  return { cadeia: cad, ramo, ...r, nome: k ? dados.ciclo.passos[(k - 1) % 8].nome : 'oxaloacetato' };
}
export const protons = (doador: 'NADH' | 'succinato') => (doador === 'NADH' ? dados.cadeia.I : 0) + dados.cadeia.III + dados.cadeia.IV;
export const atpPor = (h: number, c?: number) => h / (c ? (c + dados.motor.ATP_por_volta) / dados.motor.ATP_por_volta : dados.cadeia.por_ATP);
/** ΔG (kJ/mol) de devolver um mol de H⁺ à matriz. */
export const forcaProton = (dPsi: number, dpH: number, T = 310) => (2.303 * 8.314 * T * dpH + 96485 * dPsi) / 1000;
/** Transportadores cheios de elétrons (antes do bloqueio) ou vazios (depois). */
export const cheio = (i: number, veneno: number) => i <= dados.venenos.itens[veneno].depois_de;
export type Sitio = 'ADP' | 'ATP' | 'vazio';
/** Conformação da subunidade β i depois de γ girar `terco` passos de 120° no sentido da síntese. */
export const beta = (i: number, terco: number): Sitio => (['ADP', 'ATP', 'vazio'] as const)[(((i + terco) % 3) + 3) % 3];
export type Frasco = 'succinato' | 'ADP' | 'oligomicina' | 'DNP' | 'cianeto';
/** Velocidades (unidade arbitrária) de consumo de O₂ e de síntese de ATP com o que já foi posto. */
export function camara(f: Frasco[]) { const t = (x: Frasco) => f.includes(x), anda = t('succinato') && !t('cianeto'), sintase = t('ADP') && !t('oligomicina'); return { o2: !anda ? 0 : t('DNP') || sintase ? 1 : 0.08, atp: anda && sintase && !t('DNP') ? 1 : 0 }; }
