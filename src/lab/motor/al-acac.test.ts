// Roda a demonstração do motor da bancada I-1 ([Al(acac)3]) do início ao fim.
import { describe, expect, it } from 'vitest';
import { BancadaAlAcac, ETAPAS, PH_99, SIM, TEORICO, V_EQ_mL } from './al-acac.svelte';

describe('Motor da bancada [Al(acac)3]', () => {
  it('demonstração completa: salto com erro < 5%, rendimento dentro do esperado', () => {
    const b = new BancadaAlAcac(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(Math.abs(b.saltoMedido! - V_EQ_mL) / V_EQ_mL).toBeLessThan(0.05);
    expect(b.rendimentoPct!).toBeGreaterThan(75);
    expect(b.rendimentoPct!).toBeLessThan(81);
    expect(TEORICO.limitante).toBe('Al(NO₃)₃·9H₂O');
    expect(PH_99).toBeGreaterThan(3);
    expect(b.estrelas).toBe(3);
    expect(SIM.rendimento_didatico).toBe(0.78);
  });
  it('previsão errada não avança', () => {
    const b = new BancadaAlAcac(1);
    b.prever('sobe');
    expect(b.etapa).toBe(0);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('passo fora de ordem é recusado; base antes do Hacac também', () => {
    const b = new BancadaAlAcac(1);
    b.fazerPasso('base');
    expect(b.passosFeitos).toEqual([]);
    b.adicionarBase(1);
    expect(b.vBase).toBe(0);
  });
  it('passar de pH 8 pede para refazer; ácido demais impede o passo da base', () => {
    const b = new BancadaAlAcac(1);
    b.fazerPasso('dissolver'); b.fazerPasso('hacac');
    b.adicionarBase(5);
    b.fazerPasso('base');
    expect(b.passosFeitos).toEqual(['dissolver', 'hacac']);
    b.adicionarBase(20);
    b.fazerPasso('base');
    expect(b.passosFeitos).not.toContain('base');
    b.refazerBase();
    expect(b.vBase).toBe(0);
  });
  it('destino errado de resíduo não conclui a etapa final', () => {
    const b = new BancadaAlAcac(1);
    b.lerFichas();
    b.destinar('filtrado', 'pia');
    expect(b.cumprida('seguranca')).toBe(false);
  });
  it('recristalização só no modo livre', () => {
    const b = new BancadaAlAcac(1);
    b.massaProduto = 2;
    b.recristalizarProduto();
    expect(b.massaRecristalizada).toBeNull();
    b.trocarModo('livre');
    b.recristalizarProduto();
    expect(b.massaRecristalizada).toBeCloseTo(1.7, 3);
  });
  it('pedir ajuda reduz as estrelas', () => {
    const b = new BancadaAlAcac(1);
    b.pedirAjuda(); b.pedirAjuda(); b.pedirAjuda();
    expect(b.estrelas).toBe(1);
  });
});
