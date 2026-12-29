// Modelo puro do módulo 6 de Orgânica: redução em etapas, enol, acidez do alcino, cadeia radicalar e seletividade.
import dados from '../data/organica-06-alquinos-radicais.json';
export { dados };

// ---------- 1. Redução com metal em amônia ----------
export type Especie = 'e' | 'h';
export const ESTAGIOS = ['alcino', 'ânion-radical', 'radical vinílico', 'ânion vinílico', 'trans-alceno'] as const;
/** Ordem do mecanismo: e⁻, H⁺, e⁻, H⁺. Devolve o próximo estágio, ou o mesmo se a peça não serve agora. */
export const passoAmonia = (estagio: number, peca: Especie) => (estagio < 4 && peca === (estagio % 2 ? 'h' : 'e') ? estagio + 1 : estagio);

// ---------- 2. Hidratação de alcino terminal ----------
export type Via = 'mercurio' | 'borano';
/** Carbono que recebe o O (1 = ponta, 2 = interno) e o que resta depois da tautomeria. */
export const hidratar = (via: Via) => (via === 'mercurio' ? { carbono: 2, produto: 'cetona', nome: '2-hexanona' } : { carbono: 1, produto: 'aldeído', nome: 'hexanal' });

// ---------- 3. Acidez ----------
export const base = (id: string) => dados.pka.bases.find((b) => b.id === id)!;
/** log K de C₂H₂ + B⁻ ⇌ C₂H⁻ + HB. */
export const logK = (id: string) => base(id).pka - dados.pka.etino;
export const tiraProton = (id: string) => logK(id) > 0;

// ---------- 4. Cadeia ----------
const E = dados.energias_kJ_mol;
export const propagacao1 = E['CH3-H'] - E['H-Cl'];
export const propagacao2 = E['Cl-Cl'] - E['CH3-Cl'];
/** ΔH de tirar o H terciário do 2-metilpropano. */
export const abstracao = (x: 'Cl' | 'Br') => E['terc-H'] - E[`H-${x}`];

// ---------- 5. Seletividade do cloro ----------
export function produtosCloro(h: { primario?: number; secundario?: number; terciario?: number }) {
  const r = dados.reatividade_cloro, p = (h.primario ?? 0) * r.primario, s = (h.secundario ?? 0) * r.secundario, t = (h.terciario ?? 0) * r.terciario, tot = p + s + t;
  return { primario: (100 * p) / tot, secundario: (100 * s) / tot, terciario: (100 * t) / tot };
}
