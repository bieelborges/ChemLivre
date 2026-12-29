// Modelo puro do módulo 8 de Orgânica: onde o eletrófilo entra, por onde a carga passa e em que ordem montar o anel.
import dados from '../data/organica-08-substituicao-aromatica.json';
export { dados };
export type Grupo = 'CH3' | 'OH' | 'Cl' | 'Br' | 'NO2' | 'CHO' | 'COR';
/** Posições 0 a 5; 0 é o topo. */
export type Anel = Partial<Record<number, Grupo>>;
/** Força relativa só para decidir quem manda; op = orientador orto e para. */
const F: Record<Grupo, { op: boolean; peso: number; ativa: boolean }> = {
  OH: { op: true, peso: 16, ativa: true }, CH3: { op: true, peso: 8, ativa: true }, Cl: { op: true, peso: 4, ativa: false }, Br: { op: true, peso: 4, ativa: false },
  NO2: { op: false, peso: 2, ativa: false }, CHO: { op: false, peso: 2, ativa: false }, COR: { op: false, peso: 2, ativa: false }
};
export const orientaOP = (g: Grupo) => F[g].op;
export const ativa = (g: Grupo) => F[g].ativa;
export const dist = (i: number, j: number) => { const d = Math.abs(i - j) % 6; return Math.min(d, 6 - d); };
export const relacao = (i: number, j: number) => (['ipso', 'orto', 'meta', 'para'] as const)[dist(i, j)];
/** Carbonos que recebem a carga + quando o eletrófilo entra em `p`: orto e para a ele. */
export const cargas = (p: number) => [(p + 1) % 6, (p + 3) % 6, (p + 5) % 6];
/** Friedel–Crafts não funciona em anel com grupo desativador forte. */
export const friedelFunciona = (a: Anel) => !Object.values(a).some((g) => g && !F[g].op);
/** Melhor posição para um novo grupo: quem mais ativa manda; entre iguais, a mais livre. */
export function melhor(a: Anel): number {
  const ocup = Object.entries(a) as [string, Grupo][];
  if (!ocup.length) return 0;
  let m = -1, s = -Infinity;
  for (let i = 0; i < 6; i++) {
    if (a[i]) continue;
    let p = 0, viz = 0;
    for (const [j, g] of ocup) { const d = dist(i, +j); if (F[g].op === (d !== 2)) p += F[g].peso; if (d === 1) viz++; }
    p -= viz === 2 ? 2.5 : viz * 0.5;
    if (p > s + 1e-9) { s = p; m = i; }
  }
  return m;
}
export type Reagente = 'nitrar' | 'bromar' | 'metilar';
export function reagir(a: Anel, r: Reagente): { anel: Anel; pos: number } | null {
  if (r === 'metilar' && !friedelFunciona(a)) return null;
  if (Object.keys(a).length >= 6) return null;
  const pos = melhor(a);
  return { anel: { ...a, [pos]: r === 'nitrar' ? 'NO2' : r === 'bromar' ? 'Br' : 'CH3' }, pos };
}
/** Mesma molécula a menos de girar ou virar o anel. */
export function igual(a: Anel, b: Anel) {
  const s = (x: Anel, g: number, v: number) => Array.from({ length: 6 }, (_, i) => x[(((v * i + g) % 6) + 6) % 6] ?? '-').join();
  const alvo = s(b, 0, 1);
  for (let g = 0; g < 6; g++) for (const v of [1, -1]) if (s(a, g, v) === alvo) return true;
  return false;
}
/** SNAr: a carga − chega ao NO₂ só se ele estiver orto ou para ao grupo que sai. */
export const snar = (posNitro: number | null) => posNitro !== null && [1, 3].includes(dist(0, posNitro));
