import { describe, expect, it } from 'vitest';
import { DH_NEUTRO } from '../modelos/calorimetria';
import { BancadaCalorimetria, ETAPAS } from './calorimetria.svelte';

const ate = (id: string, semente = 2026) => {
  const b = new BancadaCalorimetria(semente);
  for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); }
  return b;
};
const correr = (b: BancadaCalorimetria) => { expect(b.misturar()).toBe(true); b.avancar(1); };

describe('bancada de calorimetria', () => {
  it('a demonstração cumpre tudo, com ΔH a menos de 3% nas correções e claramente menor sem elas', () => {
    for (let s = 1; s <= 40; s++) {
      const b = ate('fim', s);
      expect(b.etapa).toBe(ETAPAS.length);
      expect(b.erros).toEqual([]);
      for (const a of ['hcl', 'hno3'] as const) {
        expect(Math.abs(b.dH(a)! / DH_NEUTRO - 1)).toBeLessThan(0.03);
        expect(b.dH(a, false)! / DH_NEUTRO).toBeLessThan(0.95);
      }
    }
  });
  it('sem fichas nada entra no copo, e a água vem antes da base', () => {
    const b = new BancadaCalorimetria();
    expect(b.porNoCopo('agua')).toBe(false);
    b.lerFichas();
    expect(b.porNoCopo('naoh')).toBe(false);
    expect(b.porNoCopo('agua')).toBe(true);
    b.aquecer(30);
    expect(b.atual.id).toBe('quente');
    expect(b.motivoSemMistura()).toContain('mais quente');
    b.aquecer(40);
    expect(b.atual.id).toBe('misturar');
    expect(b.misturar()).toBe(false);
    b.prever('meio');
    correr(b);
    expect(b.mensagem?.tipo).toBe('erro'); // sem tampa
  });
  it('sem tampa: |ΔH| cai, e esvaziar devolve à etapa', () => {
    const b = ate('neutralizar');
    b.trocarTampa(false);
    correr(b);
    expect(b.erros).toEqual(['semTampa']);
    b.moverMarca(60); b.marcar();
    expect(b.dH('hcl')! / DH_NEUTRO).toBeLessThan(0.97);
    expect(b.esvaziar('aquoso')).toBe(true);
    expect(b.atual.id).toBe('solucoes');
    expect(b.erros).toEqual([]);
    expect(b.ensaios.hcl).toBeUndefined();
  });
  it('ácido ainda morno: o ΔT sobe e a bancada avisa', () => {
    const b = ate('esperar');
    expect(b.atual.id).toBe('solucoes');
    correr(b);
    expect(b.erros).toEqual(['temperaturas']);
    b.moverMarca(60); b.marcar();
    expect(b.dH('hcl')! / DH_NEUTRO).toBeGreaterThan(1.15);
  });
  it('a reta só vale no instante da mistura', () => {
    const b = ate('salto');
    b.marcar();
    expect(b.marcado('hcl')).toBe(false);
    b.moverMarca(30); b.marcar();
    expect(b.marcado('hcl')).toBe(false);
    b.moverMarca(60); b.marcar();
    expect(b.marcado('hcl')).toBe(true);
  });
  it('a conta recusa o excesso e o copo esquecido', () => {
    const b = ate('conta');
    b.dividirPor('acido'); b.fecharConta();
    b.dividirPor('base'); b.fecharConta();
    expect(b.erros).toEqual(['excesso', 'semCopo']);
    expect(b.contaFeita).toBe(false);
    b.alternarParte('copo'); b.fecharConta();
    expect(b.contaFeita).toBe(true);
  });
  it('água vai para a pia; a mistura ácida, não', () => {
    const b = ate('solucoes');
    expect(b.esvaziar('aquoso')).toBe(false);
    expect(b.esvaziar('pia')).toBe(true);
    const c = ate('trocar');
    expect(c.esvaziar('pia')).toBe(false);
    expect(c.erros).toEqual(['pia']);
    expect(c.esvaziar('aquoso')).toBe(true);
  });
  it('o segundo ácido pede previsão, e o acético fica dentro do erro', () => {
    const b = ate('trocar');
    b.esvaziar('aquoso'); b.porNoCopo('naoh'); b.porNoBequer('hac');
    expect(b.misturar()).toBe(false);
    b.preverAcido('menor');
    correr(b); b.moverMarca(60); b.marcar();
    expect(Math.abs(b.dH('hac')! / -56.2 - 1)).toBeLessThan(0.03);
    expect(b.atual.id).toBe('repetir');
  });
  it('recomeçar limpa tudo', () => {
    const b = ate('fim');
    b.recomecar();
    expect([b.etapa, Object.keys(b.ensaios).length, b.contaFeita, b.C]).toEqual([0, 0, false, null]);
  });
});
