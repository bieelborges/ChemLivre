import { describe, expect, it } from 'vitest';
import { cargas, dados, dist, friedelFunciona, igual, melhor, orientaOP, reagir, relacao, snar, type Anel, type Grupo, type Reagente } from './organica-08-substituicao-aromatica';
const faz = (rs: Reagente[]) => rs.reduce<Anel | null>((a, r) => (a ? (reagir(a, r)?.anel ?? null) : null), {});
describe('orientação', () => {
  it('a regra prevê a maioria da tabela 16.1', () => { for (const g of dados.nitracao.itens) { expect(g.orto + g.para > g.meta).toBe(orientaOP(g.id as Grupo)); expect(g.orto + g.meta + g.para).toBe(100); } });
  it('exemplos do livro: p-nitrotolueno, p-metilfenol e ácido p-metilbenzoico', () => {
    expect(dist(melhor({ 0: 'CH3', 3: 'NO2' }), 0)).toBe(1); expect(dist(melhor({ 0: 'OH', 3: 'CH3' }), 0)).toBe(1); expect(dist(melhor({ 0: 'CH3', 3: 'COR' }), 0)).toBe(1);
  });
  it('a carga passa pelo carbono do grupo só em orto e para', () => { expect(cargas(1)).toContain(0); expect(cargas(3)).toContain(0); expect(cargas(2)).not.toContain(0); expect(relacao(0, 4)).toBe('meta'); });
});
describe('ordem', () => {
  it('nitrar e depois bromar dá meta; ao contrário, para', () => { expect(igual(faz(['nitrar', 'bromar'])!, { 0: 'NO2', 2: 'Br' })).toBe(true); expect(igual(faz(['bromar', 'nitrar'])!, { 0: 'NO2', 3: 'Br' })).toBe(true); });
  it('4-bromo-2-nitrotolueno: metilar, bromar, nitrar', () => { const alvo: Anel = { 0: 'CH3', 1: 'NO2', 3: 'Br' }; expect(igual(faz(['metilar', 'bromar', 'nitrar'])!, alvo)).toBe(true); expect(igual(faz(['nitrar', 'bromar'])!, alvo)).toBe(false); });
  it('controle: Friedel–Crafts recusa o nitrobenzeno', () => { expect(friedelFunciona({ 0: 'NO2' })).toBe(false); expect(faz(['nitrar', 'metilar'])).toBeNull(); });
});
describe('SNAr', () => it('só com NO₂ em orto ou para', () => { expect([1, 2, 3, 4, 5].map(snar)).toEqual([true, false, true, false, true]); expect(snar(null)).toBe(false); }));
