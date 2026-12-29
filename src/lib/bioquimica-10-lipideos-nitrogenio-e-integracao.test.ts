import { describe, expect, it } from 'vitest';
import { acetis, atp, cortes, dados, efeito, GASTO, reservas } from './bioquimica-10-lipideos-nitrogenio-e-integracao';
describe('β-oxidação', () => {
  it('palmitoil-CoA: 7 cortes, 8 acetil-CoA e 108 ATP', () => { expect(cortes(16)).toBe(7); expect(acetis(16)).toBe(8); expect(atp(16)).toBe(dados.palmitato.total_palmitoil_CoA); });
  it('contar 8 cortes está errado: o último dá dois acetis', () => expect(cortes(16)).not.toBe(acetis(16)));
  it('estearoil (18 C): 8 cortes e 122 ATP', () => { expect(cortes(18)).toBe(8); expect(atp(18)).toBe(122); });
});
describe('integração', () => {
  it('o glicogênio dura cerca de meio dia; a gordura, três meses', () => { expect(reservas(0).semGlicogenio).toBeGreaterThan(0.4); expect(reservas(0).semGlicogenio).toBeLessThan(0.7); expect(reservas(45).gordura).toBeGreaterThan(65); expect(reservas(91).gordura).toBeLessThan(1); expect(reservas(90).proteina).toBeGreaterThan(5); });
  it('gasto entre 1500 e 2000 kcal por dia', () => { expect(GASTO).toBeGreaterThan(1.5); expect(GASTO).toBeLessThan(2); });
  it('gordura rende mais que o dobro da proteína por quilo', () => { const r = dados.reservas; expect(r.gordura_Mcal / r.massa_kg.gordura).toBeGreaterThan((2 * r.proteina_Mcal) / r.massa_kg.proteina); });
  it('insulina abaixa e glucagon sobe', () => { expect(efeito(1, 'insulina')).toBe(0); expect(efeito(-1, 'glucagon')).toBe(0); expect(efeito(-1, 'insulina')).toBe(-2); });
});
